"""Vistas API REST para solicitudes de préstamo y acciones de flujo (aprobar, rechazar, devolver, cancelar)."""

from django.db import transaction
from django.db.models import Q
from drf_spectacular.utils import extend_schema
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from resources.models import Resource
from users.permissions import IsManagerOrAdmin

from .models import LoanRequest
from .serializers import LoanActionSerializer, LoanRequestSerializer


class LoanRequestViewSet(viewsets.ModelViewSet):
    """
    Gestión de solicitudes de préstamo.
    - Estudiantes ven y crean sus propias solicitudes.
    - Docentes/Gestores ven solicitudes de los recursos a su cargo y pueden aprobar/rechazar/devolver.
    - Administradores ven y gestionan todas las solicitudes.
    """

    serializer_class = LoanRequestSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ['get', 'post', 'head', 'options']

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
                Q(resource__manager=user)
                | Q(resource__manager__isnull=True)
                | Q(requester=user)
            )
        if user.role == 'user':
            return base_qs.filter(requester=user)
        return base_qs.none()

    def perform_create(self, serializer):
        serializer.save(requester=self.request.user, status=LoanRequest.Status.PENDING)

    @extend_schema(request=LoanActionSerializer, responses=LoanRequestSerializer)
    @action(detail=True, methods=['post'], permission_classes=[IsManagerOrAdmin])
    def approve(self, request, pk=None):
        """Aprueba una solicitud pendiente verificando nuevamente que no haya cruce de horarios."""
        action_ser = LoanActionSerializer(data=request.data)
        action_ser.is_valid(raise_exception=True)

        with transaction.atomic():
            loan = self.get_object()
            # Bloqueo optimista/pesimista del recurso para evitar aprobaciones simultáneas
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
