"""Pruebas de API, inscripción por materia, flujo de aprobación y prevención de conflictos para loans."""

from datetime import timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from resources.models import Category, Resource, Subject

from .models import LoanRequest

User = get_user_model()


class LoanWorkflowTests(APITestCase):
    def setUp(self):
        self.manager = User.objects.create_user(
            email='docente_loan@hotmail.com',
            username='docente_loan',
            password='Password123!',
            first_name='Rafael',
            last_name='Barrios',
            role=User.Role.MANAGER,
        )
        self.other_manager = User.objects.create_user(
            email='rina_loan@gmail.com',
            username='rina_loan',
            password='Password123!',
            first_name='Rina',
            last_name='Duque',
            role=User.Role.MANAGER,
        )
        self.student = User.objects.create_user(
            email='est_loan@gmail.com',
            username='est_loan',
            password='Password123!',
            first_name='Mariana',
            last_name='Silva',
            role=User.Role.USER,
        )
        cat = Category.objects.create(name='Herramientas', slug='herramientas')
        self.subject = Subject.objects.create(
            name='Desarrollo de aplicaciones 1',
            code='DA-101',
            teacher=self.manager,
        )
        self.subject.students.add(self.student)

        self.other_subject = Subject.objects.create(
            name='Gerencia y Mercadeo',
            code='GM-201',
            teacher=self.other_manager,
        )

        self.resource = Resource.objects.create(
            name='Kit Electrónica',
            code='HER-01',
            category=cat,
            subject=self.subject,
            location='Piso 1',
            manager=self.manager,
        )
        self.other_resource = Resource.objects.create(
            name='Proyector Gerencia',
            code='AUD-01',
            category=cat,
            subject=self.other_subject,
            location='Piso 2',
            manager=self.other_manager,
        )
        self.start = timezone.now() + timedelta(days=1)
        self.end = self.start + timedelta(hours=2)

    def test_student_must_be_enrolled_in_subject_to_request_resource(self):
        self.client.force_authenticate(user=self.student)
        # Mariana no está inscrita en Gerencia y Mercadeo
        bad_res = self.client.post('/api/loans/', {
            'resource': self.other_resource.id,
            'activity_title': 'Exposición de Mercadeo',
            'start_datetime': self.start.isoformat(),
            'end_datetime': self.end.isoformat(),
        }, format='json')
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_loan_approval_conflict_and_return_flow(self):
        self.client.force_authenticate(user=self.student)
        create_res = self.client.post('/api/loans/', {
            'resource': self.resource.id,
            'activity_title': 'Defensa de Proyecto',
            'purpose': 'Exposición final',
            'start_datetime': self.start.isoformat(),
            'end_datetime': self.end.isoformat(),
        }, format='json')
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        loan_id = create_res.data['id']

        # Estudiante no puede aprobar su propia solicitud
        self.assertEqual(
            self.client.post(f'/api/loans/{loan_id}/approve/').status_code,
            status.HTTP_403_FORBIDDEN,
        )

        # Docente dueño de la materia aprueba
        self.client.force_authenticate(user=self.manager)
        approve_res = self.client.post(f'/api/loans/{loan_id}/approve/', {}, format='json')
        self.assertEqual(approve_res.status_code, status.HTTP_200_OK)
        self.assertEqual(approve_res.data['status'], LoanRequest.Status.APPROVED)

        # Solicitud en horario solapado debe rechazarse
        self.client.force_authenticate(user=self.student)
        conflict_res = self.client.post('/api/loans/', {
            'resource': self.resource.id,
            'activity_title': 'Otro evento',
            'start_datetime': (self.start + timedelta(minutes=30)).isoformat(),
            'end_datetime': (self.end + timedelta(minutes=30)).isoformat(),
        }, format='json')
        self.assertEqual(conflict_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Docente registra devolución
        self.client.force_authenticate(user=self.manager)
        return_res = self.client.post(f'/api/loans/{loan_id}/return/', {}, format='json')
        self.assertEqual(return_res.status_code, status.HTTP_200_OK)
        self.assertEqual(return_res.data['status'], LoanRequest.Status.RETURNED)

    def test_reject_requires_reason(self):
        loan = LoanRequest.objects.create(
            requester=self.student,
            resource=self.resource,
            activity_title='Taller',
            start_datetime=self.start,
            end_datetime=self.end,
        )
        self.client.force_authenticate(user=self.manager)
        bad_reject = self.client.post(f'/api/loans/{loan.id}/reject/', {'review_notes': ''}, format='json')
        self.assertEqual(bad_reject.status_code, status.HTTP_400_BAD_REQUEST)

        ok_reject = self.client.post(
            f'/api/loans/{loan.id}/reject/',
            {'review_notes': 'Mantenimiento programado'},
            format='json',
        )
        self.assertEqual(ok_reject.status_code, status.HTTP_200_OK)
        self.assertEqual(ok_reject.data['status'], LoanRequest.Status.REJECTED)

    def test_only_student_can_request_and_manager_can_assign_in_own_subject(self):
        self.client.force_authenticate(user=self.manager)
        forbidden_create = self.client.post('/api/loans/', {
            'resource': self.resource.id,
            'activity_title': 'Solicitud indebida',
            'start_datetime': self.start.isoformat(),
            'end_datetime': self.end.isoformat(),
        }, format='json')
        self.assertEqual(forbidden_create.status_code, status.HTTP_403_FORBIDDEN)

        assign_res = self.client.post('/api/loans/assign/', {
            'student_id': self.student.id,
            'resource': self.resource.id,
            'activity_title': 'Práctica Guiada de Desarrollo',
            'purpose': 'Asignación directa del profesor',
            'start_datetime': self.start.isoformat(),
            'end_datetime': self.end.isoformat(),
        }, format='json')
        self.assertEqual(assign_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(assign_res.data['status'], LoanRequest.Status.APPROVED)
        self.assertEqual(assign_res.data['requester'], self.student.id)
