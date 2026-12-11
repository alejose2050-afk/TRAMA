"""
Modelos de categorías, materias académicas y recursos universitarios para TRAMA.
"""

from django.conf import settings
from django.db import models


class Category(models.Model):
    """Categoría de recursos (Herramientas, Espacios, Material de Apoyo, Conectividad)."""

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


class Subject(models.Model):
    """Materia o asignatura académica impartida por un docente y cursada por estudiantes."""

    name = models.CharField('nombre de la materia', max_length=150, unique=True)
    code = models.CharField('código de materia', max_length=30, unique=True)
    description = models.TextField('descripción', blank=True)
    teacher = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='taught_subjects',
        verbose_name='docente asignado',
    )
    students = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        blank=True,
        related_name='enrolled_subjects',
        verbose_name='estudiantes inscritos',
    )
    created_at = models.DateTimeField('fecha de creación', auto_now_add=True)

    class Meta:
        verbose_name = 'materia'
        verbose_name_plural = 'materias'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.code})'


class Resource(models.Model):
    """Herramienta, equipo o espacio universitario asignado a una materia."""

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
    subject = models.ForeignKey(
        Subject,
        on_delete=models.PROTECT,
        related_name='resources',
        verbose_name='materia asociada',
        null=True,
        blank=True,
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
