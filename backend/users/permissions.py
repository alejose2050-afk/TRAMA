"""
Clases de permisos personalizadas (RBAC) para Django REST Framework en TRAMA.
"""

from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """Permite acceso únicamente a usuarios autenticados con rol 'admin' o superusuario."""

    message = 'Se requieren permisos de Administrador para realizar esta acción.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.role == 'admin' or user.is_superuser)
        )


class IsManagerOrAdmin(BasePermission):
    """Permite acceso a Docentes/Gestores ('manager') y Administradores ('admin')."""

    message = 'Se requieren permisos de Docente/Gestor o Administrador para realizar esta acción.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.role in ('manager', 'admin') or user.is_superuser)
        )


class IsStudentRole(BasePermission):
    """Permite solicitar recursos únicamente a usuarios con rol 'user' (Estudiante)."""

    message = 'Únicamente los estudiantes pueden registrar solicitudes de préstamo.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.role == 'user'
        )
