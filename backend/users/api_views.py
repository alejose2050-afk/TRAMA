"""
Vistas API REST para autenticación JWT, registro, perfil y gestión de usuarios.
"""

from django.contrib.auth import get_user_model
from rest_framework import generics, status, viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .permissions import IsAdminRole, IsManagerOrAdmin
from .serializers import (
    AdminUserSerializer,
    CustomTokenObtainPairSerializer,
    RegisterSerializer,
    UserMeSerializer,
)

User = get_user_model()


class CustomTokenObtainPairView(TokenObtainPairView):
    """Inicio de sesión con correo y contraseña; devuelve access, refresh y perfil básico."""

    permission_classes = [AllowAny]
    serializer_class = CustomTokenObtainPairSerializer


class RegisterAPIView(generics.CreateAPIView):
    """Registro público de nuevos estudiantes; devuelve tokens JWT para acceso inmediato."""

    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        refresh = RefreshToken.for_user(user)
        user_data = UserMeSerializer(user).data

        return Response(
            {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': user_data,
            },
            status=status.HTTP_201_CREATED,
        )


class MeAPIView(generics.RetrieveUpdateAPIView):
    """Consulta y actualización del perfil del usuario autenticado."""

    permission_classes = [IsAuthenticated]
    serializer_class = UserMeSerializer

    def get_object(self):
        return self.request.user


class UserAdminViewSet(viewsets.ModelViewSet):
    """Gestión de usuarios y asignación de roles exclusiva para Administradores."""

    queryset = User.objects.select_related('profile').order_by('-date_joined')
    serializer_class = AdminUserSerializer
    permission_classes = [IsAdminRole]
    http_method_names = ['get', 'patch', 'head', 'options']


class StudentListAPIView(generics.ListAPIView):
    """Lista de estudiantes activos inscritos en las materias del docente (o todos para el Admin)."""

    serializer_class = AdminUserSerializer
    permission_classes = [IsManagerOrAdmin]

    def get_queryset(self):
        user = self.request.user
        qs = User.objects.select_related('profile').prefetch_related('enrolled_subjects').filter(role='user', is_active=True)
        subject_id = self.request.query_params.get('subject')
        include_all = self.request.query_params.get('all') == 'true'

        if user.role == 'manager' and not include_all:
            qs = qs.filter(enrolled_subjects__teacher=user)
        if subject_id:
            qs = qs.filter(enrolled_subjects__id=subject_id)

        return qs.distinct().order_by('first_name', 'last_name')
