"""Pruebas de API, autenticación JWT y seguridad RBAC para la app users."""

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class UserAuthSecurityTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(
            email='admin_test@gmail.com',
            username='admin_test',
            password='Password123!',
            first_name='Carlos',
            last_name='Mendoza',
        )
        self.student = User.objects.create_user(
            email='est_test@gmail.com',
            username='est_test',
            password='Password123!',
            first_name='Mariana',
            last_name='Silva',
            role=User.Role.USER,
        )

    def test_register_forces_student_role_and_avoids_username_collision(self):
        res1 = self.client.post('/api/auth/register/', {
            'first_name': 'Luis',
            'last_name': 'Perez',
            'email': 'luis@gmail.com',
            'department': 'Ingeniería',
            'password': 'TramaPassword99',
            'password_confirm': 'TramaPassword99',
            'role': 'admin',  # Intento de escalamiento de privilegios
        }, format='json')
        self.assertEqual(res1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res1.data['user']['role'], 'user')
        self.assertIn('access', res1.data)

        # Segundo registro con mismo prefijo pero otro dominio (Hotmail)
        res2 = self.client.post('/api/auth/register/', {
            'first_name': 'Luis',
            'last_name': 'Gomez',
            'email': 'luis@hotmail.com',
            'department': 'Ingeniería',
            'password': 'TramaPassword99',
            'password_confirm': 'TramaPassword99',
        }, format='json')
        self.assertEqual(res2.status_code, status.HTTP_201_CREATED)
        self.assertNotEqual(res1.data['user']['username'], res2.data['user']['username'])

    def test_jwt_login_and_me_profile(self):
        login_res = self.client.post('/api/auth/login/', {
            'email': 'est_test@gmail.com',
            'password': 'Password123!',
        }, format='json')
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        token = login_res.data['access']

        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        me_res = self.client.get('/api/auth/me/')
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data['email'], 'est_test@gmail.com')

        # Intentar cambiar su propio rol vía PATCH debe ignorarse
        patch_res = self.client.patch('/api/auth/me/', {'role': 'admin'}, format='json')
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.student.refresh_from_db()
        self.assertEqual(self.student.role, User.Role.USER)

    def test_user_management_restricted_to_admin(self):
        self.client.force_authenticate(user=self.student)
        res_forbidden = self.client.get('/api/auth/manage/')
        self.assertEqual(res_forbidden.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.admin)
        res_ok = self.client.get('/api/auth/manage/')
        self.assertEqual(res_ok.status_code, status.HTTP_200_OK)
