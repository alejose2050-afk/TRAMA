"""Pruebas de API, flujo de aprobación y prevención de conflictos para loans."""

from datetime import timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from resources.models import Category, Resource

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
        self.student = User.objects.create_user(
            email='est_loan@gmail.com',
            username='est_loan',
            password='Password123!',
            first_name='Mariana',
            last_name='Silva',
            role=User.Role.USER,
        )
        cat = Category.objects.create(name='Laboratorios', slug='laboratorios')
        self.resource = Resource.objects.create(
            name='Lab 1',
            code='LAB-01',
            category=cat,
            location='Piso 1',
            manager=self.manager,
        )
        self.start = timezone.now() + timedelta(days=1)
        self.end = self.start + timedelta(hours=2)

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

        # Docente aprueba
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

    def test_only_student_can_request_and_manager_can_assign(self):
        # Un docente no debe usar el endpoint de solicitud de estudiante
        self.client.force_authenticate(user=self.manager)
        forbidden_create = self.client.post('/api/loans/', {
            'resource': self.resource.id,
            'activity_title': 'Solicitud indebida',
            'start_datetime': self.start.isoformat(),
            'end_datetime': self.end.isoformat(),
        }, format='json')
        self.assertEqual(forbidden_create.status_code, status.HTTP_403_FORBIDDEN)

        # Un docente sí puede montar una actividad y asignar el recurso a un estudiante
        assign_res = self.client.post('/api/loans/assign/', {
            'student_id': self.student.id,
            'resource': self.resource.id,
            'activity_title': 'Práctica Guiada de Laboratorio',
            'purpose': 'Asignación directa del profesor',
            'start_datetime': self.start.isoformat(),
            'end_datetime': self.end.isoformat(),
        }, format='json')
        self.assertEqual(assign_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(assign_res.data['status'], LoanRequest.Status.APPROVED)
        self.assertEqual(assign_res.data['requester'], self.student.id)
