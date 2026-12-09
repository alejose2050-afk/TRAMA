"""Registro de modelos de resources en Django Admin."""

from django.contrib import admin

from .models import Category, Resource


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'icon')
    prepopulated_fields = {'slug': ('name',)}
    search_fields = ('name',)


@admin.register(Resource)
class ResourceAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'category', 'location', 'status', 'manager')
    list_filter = ('status', 'category')
    search_fields = ('code', 'name', 'location')
