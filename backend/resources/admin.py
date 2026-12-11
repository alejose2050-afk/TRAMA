"""Registro de modelos de resources en Django Admin."""

from django.contrib import admin

from .models import Category, Resource, Subject


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'icon')
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ('name',)


@admin.register(Subject)
class SubjectAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'teacher')
    search_fields = ('code', 'name', 'teacher__email')
    filter_horizontal = ('students',)


@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'subject', 'category', 'location', 'status', 'manager')
    list_filter = ('status', 'category', 'subject')
    search_fields = ('code', 'name', 'location')
