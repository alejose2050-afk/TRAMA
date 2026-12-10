"""Pruebas de API y permisos RBAC para la app resources."""

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Category, Resource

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
        self.student = User.objects.create_user(
            email='est_res@gmail.com',
            username='est_res',
            password='Password123!',
            first_name='Ana',
            last_name='Torres',
            role=User.Role.USER,
        )
        self.category = Category.objects.create(name='Audiovisual', slug='audiovisual')
        self.resource = Resource.objects.create(
            name='Video Beam Prueba',
            code='VB-100',
            category=self.category,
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
            'name': 'Nuevo Proyector',
            'code': 'VB-101',
            'category': self.category.id,
            'location': 'Aula 2',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_manager_can_create_resource(self):
        self.client.force_authenticate(user=self.manager)
        res = self.client.post('/api/resources/', {
            'name': 'Nuevo Proyector',
            'code': 'vb-101',
            'category': self.category.id,
            'location': 'Aula 2',
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['code'], 'VB-101')
