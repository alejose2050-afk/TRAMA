"""Vistas de la API para consultar y administrar categorías, materias y recursos."""

from django.db.models import Q
from drf_spectacular.utils import extend_schema
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from users.permissions import IsAdminRole, IsManagerOrAdmin, IsStudentRole

from .models import Category, Resource, Subject
from .serializers import CategorySerializer, ResourceSerializer, SubjectSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    """Listado público de categorías para resumen; creación y edición solo para Gestor o Admin."""

    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [AllowAny()]
        return [IsManagerOrAdmin()]


class SubjectViewSet(viewsets.ModelViewSet):
    """
    Materias académicas:
    - Todos los usuarios autenticados pueden consultar las materias disponibles.
    - Los estudiantes pueden inscribirse (enroll) o retirarse (unenroll) de una materia.
    - Los administradores pueden crear y asignar materias a docentes.
    """

    serializer_class = SubjectSerializer

    def get_queryset(self):
        qs = Subject.objects.select_related('teacher').prefetch_related('students', 'resources').all()
        user = self.request.user
        if self.request.query_params.get('mine') == 'true' and user.is_authenticated:
            if user.role == 'manager':
                qs = qs.filter(teacher=user)
            elif user.role == 'user':
                qs = qs.filter(students=user)
        return qs

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [IsAuthenticated()]
        if self.action in ('enroll', 'unenroll'):
            return [IsStudentRole()]
        if self.action == 'add_student':
            return [IsManagerOrAdmin()]
        return [IsAdminRole()]

    @extend_schema(request=None, responses=SubjectSerializer)
    @action(detail=True, methods=['post'], permission_classes=[IsStudentRole])
    def enroll(self, request, pk=None):
        """Inscribe al estudiante autenticado en la materia para habilitar sus recursos."""
        subject = self.get_object()
        subject.students.add(request.user)
        subject.refresh_from_db()
        return Response(self.get_serializer(subject).data, status=status.HTTP_200_OK)

    @extend_schema(request=None, responses=SubjectSerializer)
    @action(detail=True, methods=['post'], permission_classes=[IsStudentRole])
    def unenroll(self, request, pk=None):
        """Retira al estudiante autenticado de la materia."""
        subject = self.get_object()
        subject.students.remove(request.user)
        subject.refresh_from_db()
        return Response(self.get_serializer(subject).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], permission_classes=[IsManagerOrAdmin], url_path='add-student')
    def add_student(self, request, pk=None):
        """Permite al docente titular (o Admin) agregar un estudiante registrado a su materia."""
        from django.contrib.auth import get_user_model
        User = get_user_model()

        subject = self.get_object()
        if request.user.role == 'manager' and subject.teacher_id != request.user.id:
            raise PermissionDenied('Solo puedes inscribir alumnos en tus propias materias.')

        student_id = request.data.get('student_id')
        try:
            student = User.objects.get(pk=student_id, role='user', is_active=True)
        except (User.DoesNotExist, TypeError, ValueError):
            return Response(
                {'detail': 'Selecciona un estudiante válido y activo.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        subject.students.add(student)
        subject.refresh_from_db()
        return Response(self.get_serializer(subject).data, status=status.HTTP_200_OK)


class ResourceViewSet(viewsets.ModelViewSet):
    """
    Catálogo detallado para usuarios autenticados:
    - Docentes/Gestores solo pueden crear/editar/eliminar recursos en sus propias materias.
    - Estudiantes pueden filtrar recursos por materia o ver solo los de sus materias inscritas (?enrolled=true).
    """

    serializer_class = ResourceSerializer

    def get_queryset(self):
        qs = Resource.objects.select_related('category', 'subject', 'subject__teacher', 'manager').all()
        category = self.request.query_params.get('category')
        subject_id = self.request.query_params.get('subject')
        status_param = self.request.query_params.get('status')
        search = self.request.query_params.get('search')
        enrolled_only = self.request.query_params.get('enrolled')
        mine_only = self.request.query_params.get('mine')

        if category:
            qs = qs.filter(category_id=category)
        if subject_id:
            qs = qs.filter(subject_id=subject_id)
        if status_param:
            qs = qs.filter(status=status_param)
        if enrolled_only == 'true' and self.request.user.role == 'user':
            qs = qs.filter(subject__students=self.request.user)
        if mine_only == 'true' and self.request.user.role == 'manager':
            qs = qs.filter(subject__teacher=self.request.user)
        if search:
            qs = qs.filter(
                Q(name__icontains=search)
                | Q(code__icontains=search)
                | Q(location__icontains=search)
                | Q(subject__name__icontains=search)
            )
        return qs

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [IsAuthenticated()]
        return [IsManagerOrAdmin()]

    def _assert_subject_ownership(self, resource):
        user = self.request.user
        if user.role == 'manager' and (not resource.subject or resource.subject.teacher_id != user.id):
            raise PermissionDenied('No puedes modificar ni eliminar recursos de una materia que no tienes asignada.')

    def perform_create(self, serializer):
        subject = serializer.validated_data['subject']
        serializer.save(manager=subject.teacher)

    def perform_update(self, serializer):
        self._assert_subject_ownership(self.get_object())
        subject = serializer.validated_data.get('subject', self.get_object().subject)
        serializer.save(manager=subject.teacher if subject else self.request.user)

    def perform_destroy(self, instance):
        self._assert_subject_ownership(instance)
        instance.delete()
