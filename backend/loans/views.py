"""Vistas API REST para solicitudes de préstamo y acciones de flujo (aprobar, rechazar, devolver, cancelar)."""

from django.db import transaction
from django.db.models import Q
from drf_spectacular.utils import extend_schema
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from resources.models import Resource
from users.permissions import IsManagerOrAdmin, IsStudentRole

from .models import LoanRequest
from .serializers import LoanActionSerializer, LoanAssignSerializer, LoanRequestSerializer


class LoanRequestViewSet(viewsets.ModelViewSet):
    """
    Gestión de solicitudes de préstamo y asignación de actividades.
    - Estudiantes: únicos solicitantes de recursos (POST /api/loans/) y ven sus solicitudes.
    - Docentes/Gestores: montan actividades y asignan recursos a estudiantes (POST /api/loans/assign/),
      y aprueban/rechazan/reciben devoluciones de solicitudes.
    - Administradores: supervisan todas las solicitudes.
    """

    serializer_class = LoanRequestSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post', 'head', 'options']

    def get_permissions(self):
        if self.action == 'create':
            return [IsStudentRole()]
        return super().get_permissions()

    def get_queryset(self):
        user = self.request.user
        base_qs = LoanRequest.objects.select_related('requester', 'resource', 'reviewed_by')
        status_filter = self.request.query_params.get('status')

        if status_filter:
            base_qs = base_qs.filter(status=status_filter)

        if user.role == 'admin' or user.is_superuser:
            return base_qs
        if user.role == 'manager':
            return base_qs.filter(
                Q(resource__subject__teacher=user)
                | Q(resource__manager=user)
            )
        if user.role == 'user':
            return base_qs.filter(requester=user)
        return base_qs.none()

    def _assert_manager_subject(self, loan):
        user = self.request.user
        if user.role == 'manager':
            subject_teacher_id = loan.resource.subject.teacher_id if loan.resource.subject else None
            if subject_teacher_id != user.id and loan.resource.manager_id != user.id:
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied('No puedes gestionar préstamos de una materia que no tienes asignada.')

    def perform_create(self, serializer):
        serializer.save(requester=self.request.user, status=LoanRequest.Status.PENDING)

    @extend_schema(request=LoanAssignSerializer, responses=LoanRequestSerializer)
    @action(detail=False, methods=['post'], permission_classes=[IsManagerOrAdmin])
    def assign(self, request):
        """Permite a un Docente/Gestor montar una actividad académica y asignar un recurso a un estudiante."""
        serializer = LoanAssignSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        student = serializer.validated_data.pop('student_id')

        with transaction.atomic():
            resource = Resource.objects.select_for_update().get(pk=serializer.validated_data['resource'].id)
            loan = LoanRequest.objects.create(
                requester=student,
                resource=resource,
                activity_title=serializer.validated_data['activity_title'],
                purpose=serializer.validated_data.get('purpose', ''),
                start_datetime=serializer.validated_data['start_datetime'],
                end_datetime=serializer.validated_data['end_datetime'],
                status=LoanRequest.Status.APPROVED,
                reviewed_by=request.user,
                review_notes='Actividad y recurso asignados directamente por el docente.',
            )

        return Response(LoanRequestSerializer(loan).data, status=status.HTTP_201_CREATED)

    @extend_schema(request=LoanActionSerializer, responses=LoanRequestSerializer)
    @action(detail=True, methods=['post'], permission_classes=[IsManagerOrAdmin])
    def approve(self, request, pk=None):
        """Aprueba una solicitud pendiente verificando nuevamente que no haya cruce de horarios."""
        action_ser = LoanActionSerializer(data=request.data)
        action_ser.is_valid(raise_exception=True)

        with transaction.atomic():
            loan = self.get_object()
            self._assert_manager_subject(loan)
            # Bloquea el registro del recurso un instante para evitar aprobar dos préstamos al mismo tiempo
            Resource.objects.select_for_update().get(pk=loan.resource_id)

            if loan.status != LoanRequest.Status.PENDING:
                return Response(
                    {'detail': 'Solo se pueden aprobar solicitudes en estado Pendiente.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if loan.resource.status != Resource.Status.AVAILABLE:
                return Response(
                    {'detail': 'El recurso no se encuentra operativo en este momento.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if loan.has_approved_conflict():
                return Response(
                    {'detail': 'Existe un conflicto de horario con otro préstamo ya aprobado.'},
                    status=status.HTTP_409_CONFLICT,
                )

            loan.status = LoanRequest.Status.APPROVED
            loan.reviewed_by = request.user
            loan.review_notes = action_ser.validated_data.get('review_notes', '')
            loan.save()

        return Response(self.get_serializer(loan).data)

    @extend_schema(request=LoanActionSerializer, responses=LoanRequestSerializer)
    @action(detail=True, methods=['post'], permission_classes=[IsManagerOrAdmin])
    def reject(self, request, pk=None):
        """Rechaza una solicitud pendiente exigiendo un motivo de revisión."""
        action_ser = LoanActionSerializer(data=request.data)
        action_ser.is_valid(raise_exception=True)
        notes = action_ser.validated_data.get('review_notes', '').strip()

        if not notes:
            return Response(
                {'review_notes': ['Debes indicar el motivo del rechazo.']},
                status=status.HTTP_400_BAD_REQUEST,
            )

        loan = self.get_object()
        self._assert_manager_subject(loan)
        if loan.status != LoanRequest.Status.PENDING:
            return Response(
                {'detail': 'Solo se pueden rechazar solicitudes en estado Pendiente.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        loan.status = LoanRequest.Status.REJECTED
        loan.reviewed_by = request.user
        loan.review_notes = notes
        loan.save()
        return Response(self.get_serializer(loan).data)

    @extend_schema(request=LoanActionSerializer, responses=LoanRequestSerializer)
    @action(detail=True, methods=['post'], permission_classes=[IsManagerOrAdmin], url_path='return')
    def mark_returned(self, request, pk=None):
        """Registra la devolución de un recurso previamente aprobado."""
        loan = self.get_object()
        self._assert_manager_subject(loan)
        if loan.status != LoanRequest.Status.APPROVED:
            return Response(
                {'detail': 'Solo se pueden marcar como devueltos los préstamos aprobados.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        loan.status = LoanRequest.Status.RETURNED
        loan.save()
        return Response(self.get_serializer(loan).data)

    @extend_schema(request=None, responses=LoanRequestSerializer)
    @action(detail=True, methods=['post'], permission_classes=[IsAuthenticated])
    def cancel(self, request, pk=None):
        """Permite al solicitante (o al Admin) cancelar su propia solicitud mientras esté pendiente."""
        loan = self.get_object()
        if loan.requester != request.user and request.user.role != 'admin' and not request.user.is_superuser:
            return Response(
                {'detail': 'No tienes permiso para cancelar esta solicitud.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        if loan.status != LoanRequest.Status.PENDING:
            return Response(
                {'detail': 'Solo se pueden cancelar solicitudes en estado Pendiente.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        loan.status = LoanRequest.Status.CANCELLED
        loan.save()
        return Response(self.get_serializer(loan).data)
