"""
Permisos personalizados por rol para las rutas de la API.
"""

from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """Solo permite el paso a usuarios con rol de Administrador."""

    message = 'Se requieren permisos de Administrador para realizar esta acción.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.role == 'admin' or user.is_superuser)
        )


class IsManagerOrAdmin(BasePermission):
    """Permite el paso a Docentes/Gestores y Administradores."""

    message = 'Se requieren permisos de Docente o Administrador para realizar esta acción.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.role in ('manager', 'admin') or user.is_superuser)
        )


class IsStudentRole(BasePermission):
    """Solo permite que los Estudiantes envíen solicitudes de préstamo o se inscriban en materias."""

    message = 'Únicamente los estudiantes pueden realizar esta acción.'

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and user.role == 'user'
        )
