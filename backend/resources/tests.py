"""Pruebas de API, materias por docente, inscripción estudiantil y permisos RBAC para resources."""

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Category, Resource, Subject

User = get_user_model()


class ResourceAPITests(APITestCase):
    def setUp(self):
        self.manager = User.objects.create_user(
            email='docente_res@hotmail.com',
            username='docente_res',
            password='Password123!',
            first_name='Rafael',
            last_name='Barrios',
            role=User.Role.MANAGER,
        )
        self.other_manager = User.objects.create_user(
            email='rina_res@gmail.com',
            username='rina_res',
            password='Password123!',
            first_name='Rina',
            last_name='Duque',
            role=User.Role.MANAGER,
        )
        self.student = User.objects.create_user(
            email='est_res@gmail.com',
            username='est_res',
            password='Password123!',
            first_name='Ana',
            last_name='Torres',
            role=User.Role.USER,
        )
        self.category = Category.objects.create(name='Herramientas', slug='herramientas')
        self.subject_rafael = Subject.objects.create(
            name='Desarrollo de aplicaciones 1',
            code='DA-101',
            teacher=self.manager,
        )
        self.subject_rina = Subject.objects.create(
            name='Gerencia y Mercadeo',
            code='GM-201',
            teacher=self.other_manager,
        )
        self.resource = Resource.objects.create(
            name='Kit Prueba',
            code='HER-100',
            category=self.category,
            subject=self.subject_rafael,
            location='Aula 1',
            manager=self.manager,
        )

    def test_catalog_requires_authentication(self):
        anon_res = self.client.get('/api/resources/')
        self.assertEqual(anon_res.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(user=self.student)
        auth_res = self.client.get('/api/resources/')
        self.assertEqual(auth_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(auth_res.data), 1)

    def test_student_cannot_create_resource(self):
        self.client.force_authenticate(user=self.student)
        res = self.client.post('/api/resources/', {
            'name': 'Nuevo Kit',
            'code': 'HER-101',
            'category': self.category.id,
            'subject': self.subject_rafael.id,
            'location': 'Aula 2',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_teacher_can_only_create_resource_in_own_subject(self):
        self.client.force_authenticate(user=self.manager)
        # Puede crear en su materia (Desarrollo de aplicaciones 1)
        ok_res = self.client.post('/api/resources/', {
            'name': 'Nuevo Kit',
            'code': 'her-101',
            'category': self.category.id,
            'subject': self.subject_rafael.id,
            'location': 'Aula 2',
        }, format='json')
        self.assertEqual(ok_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ok_res.data['code'], 'HER-101')

        # No puede crear en la materia de Rina Duque
        bad_res = self.client.post('/api/resources/', {
            'name': 'Kit Ajeno',
            'code': 'HER-102',
            'category': self.category.id,
            'subject': self.subject_rina.id,
            'location': 'Aula 3',
        }, format='json')
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_student_can_enroll_and_unenroll_in_subject(self):
        self.client.force_authenticate(user=self.student)
        enroll_res = self.client.post(f'/api/resources/subjects/{self.subject_rina.id}/enroll/')
        self.assertEqual(enroll_res.status_code, status.HTTP_200_OK)
        self.assertTrue(enroll_res.data['is_enrolled'])

        unenroll_res = self.client.post(f'/api/resources/subjects/{self.subject_rina.id}/unenroll/')
        self.assertEqual(unenroll_res.status_code, status.HTTP_200_OK)
        self.assertFalse(unenroll_res.data['is_enrolled'])
        self.assertEqual(unenroll_res.data['students_count'], 0)

    def test_teacher_add_student_updates_counter_and_seed_preserves_enrollments(self):
        from django.core.management import call_command

        self.client.force_authenticate(user=self.other_manager)
        add_res = self.client.post(
            f'/api/resources/subjects/{self.subject_rina.id}/add-student/',
            {'student_id': self.student.id},
            format='json',
        )
        self.assertEqual(add_res.status_code, status.HTTP_200_OK)
        self.assertEqual(add_res.data['students_count'], 1)

        # Ejecutar seed_initial_data no debe borrar alumnos ya inscritos
        call_command('seed_initial_data')
        self.subject_rina.refresh_from_db()
        self.assertEqual(self.subject_rina.students.count(), 1)
