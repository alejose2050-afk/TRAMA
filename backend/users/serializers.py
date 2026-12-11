"""
Serializers de Django REST Framework para autenticación, registro y perfiles en TRAMA.
"""

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Profile

User = get_user_model()


def _generate_unique_username(email: str) -> str:
    """Genera un username único a partir del prefijo del correo para evitar colisiones."""
    base = email.split('@')[0][:140] or 'usuario'
    candidate = base
    counter = 1
    while User.objects.filter(username=candidate).exists():
        candidate = f'{base}_{counter}'
        counter += 1
    return candidate


class ProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = Profile
        fields = ['phone', 'department', 'bio']


class UserMeSerializer(serializers.ModelSerializer):
    """Serializer para consultar y actualizar el perfil propio del usuario autenticado."""

    profile = ProfileSerializer()
    role_display = serializers.CharField(source='get_role_display', read_only=True)

    class Meta:
        model = User
        fields = [
            'id',
            'email',
            'username',
            'first_name',
            'last_name',
            'role',
            'role_display',
            'is_active',
            'date_joined',
            'profile',
        ]
        read_only_fields = ['id', 'email', 'username', 'role', 'role_display', 'is_active', 'date_joined']

    def update(self, instance, validated_data):
        profile_data = validated_data.pop('profile', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if profile_data is not None:
            profile, _ = Profile.objects.get_or_create(user=instance)
            for attr, value in profile_data.items():
                setattr(profile, attr, value)
            profile.save()

        return instance


class RegisterSerializer(serializers.Serializer):
    """
    Registro público seguro: siempre asigna el rol 'user' (Estudiante)
    para evitar escalamiento de privilegios desde el cliente.
    """

    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    department = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    password_confirm = serializers.CharField(write_only=True, style={'input_type': 'password'})

    def validate_email(self, value):
        email = value.strip().lower()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError('Ya existe una cuenta registrada con este correo electrónico.')
        return email

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({'password_confirm': 'Las contraseñas no coinciden.'})
        validate_password(attrs['password'])
        return attrs

    def create(self, validated_data):
        email = validated_data['email']
        user = User.objects.create_user(
            email=email,
            username=_generate_unique_username(email),
            password=validated_data['password'],
            first_name=validated_data['first_name'].strip(),
            last_name=validated_data['last_name'].strip(),
            role=User.Role.USER,
        )
        profile, _ = Profile.objects.get_or_create(user=user)
        profile.department = validated_data['department'].strip()
        profile.save()
        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Agrega los datos esenciales del usuario a la respuesta del login JWT."""

    def validate(self, attrs):
        data = super().validate(attrs)
        profile = getattr(self.user, 'profile', None)
        data['user'] = {
            'id': self.user.id,
            'email': self.user.email,
            'first_name': self.user.first_name,
            'last_name': self.user.last_name,
            'role': self.user.role,
            'role_display': self.user.get_role_display(),
            'department': profile.department if profile else '',
        }
        return data


class AdminUserSerializer(serializers.ModelSerializer):
    """Serializer para administración de usuarios y roles por el Administrador."""

    role_display = serializers.CharField(source='get_role_display', read_only=True)
    department = serializers.CharField(source='profile.department', read_only=True)
    enrolled_subject_ids = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'email',
            'username',
            'first_name',
            'last_name',
            'role',
            'role_display',
            'department',
            'enrolled_subject_ids',
            'is_active',
            'date_joined',
        ]
        read_only_fields = ['id', 'email', 'username', 'first_name', 'last_name', 'date_joined', 'department']

    def get_enrolled_subject_ids(self, obj) -> list[int]:
        return list(obj.enrolled_subjects.values_list('id', flat=True))

    def validate(self, attrs):
        request = self.context.get('request')
        if request and self.instance == request.user:
            if attrs.get('is_active') is False:
                raise serializers.ValidationError('No puedes desactivar tu propia cuenta de administrador.')
            if 'role' in attrs and attrs['role'] != User.Role.ADMIN:
                raise serializers.ValidationError('No puedes degradar tu propio rol de administrador.')
        return attrs
