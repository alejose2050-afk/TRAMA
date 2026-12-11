"""Serializers DRF para solicitudes y flujos de aprobación de préstamos."""

from datetime import timedelta

from django.utils import timezone
from rest_framework import serializers

from resources.models import Resource

from .models import LoanRequest


class LoanRequestSerializer(serializers.ModelSerializer):
    requester_name = serializers.SerializerMethodField()
    requester_email = serializers.EmailField(source='requester.email', read_only=True)
    resource_name = serializers.CharField(source='resource.name', read_only=True)
    resource_code = serializers.CharField(source='resource.code', read_only=True)
    resource_location = serializers.CharField(source='resource.location', read_only=True)
    subject_name = serializers.CharField(source='resource.subject.name', read_only=True, default='')
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    reviewed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = LoanRequest
        fields = [
            'id',
            'requester',
            'requester_name',
            'requester_email',
            'resource',
            'resource_name',
            'resource_code',
            'resource_location',
            'subject_name',
            'activity_title',
            'purpose',
            'start_datetime',
            'end_datetime',
            'status',
            'status_display',
            'reviewed_by',
            'reviewed_by_name',
            'review_notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'requester',
            'status',
            'reviewed_by',
            'review_notes',
            'created_at',
            'updated_at',
        ]

    def get_requester_name(self, obj) -> str:
        return obj.requester.get_full_name() or obj.requester.email

    def get_reviewed_by_name(self, obj) -> str:
        if obj.reviewed_by:
            return obj.reviewed_by.get_full_name() or obj.reviewed_by.email
        return ''

    def validate(self, attrs):
        resource = attrs.get('resource')
        start = attrs.get('start_datetime')
        end = attrs.get('end_datetime')

        if resource and resource.status != Resource.Status.AVAILABLE:
            raise serializers.ValidationError({
                'resource': f'El recurso "{resource.name}" no está disponible ({resource.get_status_display()}).'
            })

        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if resource and user and user.role == 'user':
            if not resource.subject:
                raise serializers.ValidationError({
                    'resource': 'Este recurso no está vinculado a ninguna materia.'
                })
            if not resource.subject.students.filter(pk=user.pk).exists():
                raise serializers.ValidationError({
                    'resource': f'Debes estar inscrito en la materia "{resource.subject.name}" para solicitar este recurso.'
                })

        if start and end:
            if end <= start:
                raise serializers.ValidationError({
                    'end_datetime': 'La fecha y hora de fin debe ser posterior a la de inicio.'
                })
            if start < timezone.now() - timedelta(minutes=5):
                raise serializers.ValidationError({
                    'start_datetime': 'No puedes solicitar un préstamo en una fecha u hora pasada.'
                })

            conflict = LoanRequest.objects.filter(
                resource=resource,
                status=LoanRequest.Status.APPROVED,
                start_datetime__lt=end,
                end_datetime__gt=start,
            ).exists()
            if conflict:
                raise serializers.ValidationError(
                    'Ya existe un préstamo aprobado para este recurso en el horario seleccionado.'
                )

        return attrs


class LoanActionSerializer(serializers.Serializer):
    """Serializer auxiliar para observaciones en acciones de revisión."""

    review_notes = serializers.CharField(required=False, allow_blank=True, default='')


class LoanAssignSerializer(LoanRequestSerializer):
    """Serializer para que un Docente/Gestor monte una actividad y asigne un recurso a un estudiante de su materia."""

    student_id = serializers.IntegerField(write_only=True)

    class Meta(LoanRequestSerializer.Meta):
        fields = LoanRequestSerializer.Meta.fields + ['student_id']

    def validate_student_id(self, value):
        from django.contrib.auth import get_user_model
        User = get_user_model()
        try:
            student = User.objects.get(pk=value, role='user', is_active=True)
        except User.DoesNotExist:
            raise serializers.ValidationError('El estudiante seleccionado no existe o no está activo.')
        return student

    def validate(self, attrs):
        attrs = super().validate(attrs)
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        resource = attrs.get('resource')
        student = attrs.get('student_id')

        if resource and user and user.role == 'manager':
            if not resource.subject or resource.subject.teacher_id != user.id:
                raise serializers.ValidationError({
                    'resource': 'Solo puedes asignar recursos de tus materias asignadas.'
                })
        if resource and resource.subject and student:
            if not resource.subject.students.filter(pk=student.pk).exists():
                raise serializers.ValidationError({
                    'student_id': f'{student.get_full_name()} no está inscrito en "{resource.subject.name}".'
                })
        return attrs

