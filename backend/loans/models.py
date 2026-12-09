"""
Modelos de solicitudes y préstamos de recursos universitarios para TRAMA.
"""

from django.conf import settings
from django.db import models


class LoanRequest(models.Model):
    """Solicitud de préstamo de un recurso vinculada a una actividad académica."""

    class Status(models.TextChoices):
        PENDING = 'pending', 'Pendiente'
        APPROVED = 'approved', 'Aprobada'
        REJECTED = 'rejected', 'Rechazada'
        RETURNED = 'returned', 'Devuelto'
        CANCELLED = 'cancelled', 'Cancelada'

    requester = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='loan_requests',
        verbose_name='solicitante',
    )
    resource = models.ForeignKey(
        'resources.Resource',
        on_delete=models.PROTECT,
        related_name='loan_requests',
        verbose_name='recurso',
    )
    activity_title = models.CharField('actividad académica', max_length=160)
    purpose = models.TextField('propósito o detalles', blank=True)
    start_datetime = models.DateTimeField('fecha y hora de inicio')
    end_datetime = models.DateTimeField('fecha y hora de fin')
    status = models.CharField(
        'estado',
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_loans',
        verbose_name='revisado por',
    )
    review_notes = models.TextField('observaciones de revisión', blank=True)
    created_at = models.DateTimeField('fecha de solicitud', auto_now_add=True)
    updated_at = models.DateTimeField('última actualización', auto_now=True)

    class Meta:
        verbose_name = 'solicitud de préstamo'
        verbose_name_plural = 'solicitudes de préstamo'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.resource.code} — {self.activity_title} ({self.get_status_display()})'

    def has_approved_conflict(self) -> bool:
        """Verifica si existe un préstamo aprobado que se solape en el mismo horario."""
        qs = LoanRequest.objects.filter(
            resource=self.resource,
            status=self.Status.APPROVED,
            start_datetime__lt=self.end_datetime,
            end_datetime__gt=self.start_datetime,
        )
        if self.pk:
            qs = qs.exclude(pk=self.pk)
        return qs.exists()
