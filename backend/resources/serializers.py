"""Serializers DRF para categorías, materias y recursos universitarios."""

from rest_framework import serializers

from .models import Category, Resource, Subject


class CategorySerializer(serializers.ModelSerializer):
    resources_count = serializers.IntegerField(source='resources.count', read_only=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'icon', 'resources_count']


class SubjectSerializer(serializers.ModelSerializer):
    teacher_name = serializers.SerializerMethodField()
    teacher_email = serializers.EmailField(source='teacher.email', read_only=True)
    resources_count = serializers.SerializerMethodField()
    students_count = serializers.SerializerMethodField()
    is_enrolled = serializers.SerializerMethodField()

    class Meta:
        model = Subject
        fields = [
            'id',
            'name',
            'code',
            'description',
            'teacher',
            'teacher_name',
            'teacher_email',
            'resources_count',
            'students_count',
            'is_enrolled',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def get_teacher_name(self, obj) -> str:
        return obj.teacher.get_full_name() or obj.teacher.email

    def get_resources_count(self, obj) -> int:
        return obj.resources.count()

    def get_students_count(self, obj) -> int:
        return obj.students.filter(role='user', is_active=True).count()

    def get_is_enrolled(self, obj) -> bool:
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if not user or not user.is_authenticated:
            return False
        return obj.students.filter(pk=user.pk).exists()


class ResourceSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    subject_name = serializers.CharField(source='subject.name', read_only=True, default='')
    subject_code = serializers.CharField(source='subject.code', read_only=True, default='')
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    manager_name = serializers.SerializerMethodField()

    class Meta:
        model = Resource
        fields = [
            'id',
            'name',
            'code',
            'category',
            'category_name',
            'subject',
            'subject_name',
            'subject_code',
            'location',
            'description',
            'status',
            'status_display',
            'manager',
            'manager_name',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
        extra_kwargs = {
            'subject': {'required': True, 'allow_null': False},
        }

    def get_manager_name(self, obj) -> str:
        if obj.manager:
            return obj.manager.get_full_name() or obj.manager.email
        if obj.subject and obj.subject.teacher:
            return obj.subject.teacher.get_full_name() or obj.subject.teacher.email
        return 'Sin asignar'

    def validate_code(self, value):
        return value.strip().upper()

    def validate_subject(self, subject):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        if user and user.role == 'manager' and subject.teacher_id != user.id:
            raise serializers.ValidationError(
                f'Solo puedes agregar o editar recursos en tus materias asignadas. '
                f'"{subject.name}" pertenece a {subject.teacher.get_full_name()}.'
            )
        return subject
