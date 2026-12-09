"""
Modelos de categorías y recursos universitarios para TRAMA.
"""

from django.conf import settings
from django.db import models


class Category(models.Model):
    """Categoría de recursos (Audiovisual, Laboratorios, Espacios, Accesorios)."""

    name = models.CharField('nombre', max_length=100, unique=True)
    slug = models.SlugField('identificador', max_length=100, unique=True)
    description = models.TextField('descripción', blank=True)
    icon = models.CharField('icono', max_length=40, default='box')

    class Meta:
        verbose_name = 'categoría'
        verbose_name_plural = 'categorías'
        ordering = ['name']

    def __str__(self):
        return self.name


class Resource(models.Model):
    """Recurso físico o espacio universitario disponible para préstamo."""

    class Status(models.TextChoices):
        AVAILABLE = 'available', 'Disponible'
        MAINTENANCE = 'maintenance', 'En Mantenimiento'
        INACTIVE = 'inactive', 'Inactivo'

    name = models.CharField('nombre', max_length=150)
    code = models.CharField('código patrimonial', max_length=30, unique=True)
    category = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='resources',
        verbose_name='categoría',
    )
    location = models.CharField('ubicación', max_length=150)
    description = models.TextField('descripción', blank=True)
    status = models.CharField(
        'estado operativo',
        max_length=20,
        choices=Status.choices,
        default=Status.AVAILABLE,
    )
    manager = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='managed_resources',
        verbose_name='responsable',
    )
    created_at = models.DateTimeField('fecha de creación', auto_now_add=True)
    updated_at = models.DateTimeField('última actualización', auto_now=True)

    class Meta:
        verbose_name = 'recurso'
        verbose_name_plural = 'recursos'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.code})'
