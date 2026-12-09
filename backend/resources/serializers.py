"""Serializers DRF para categorías y recursos universitarios."""

from rest_framework import serializers

from .models import Category, Resource


class CategorySerializer(serializers.ModelSerializer):
    resources_count = serializers.IntegerField(source='resources.count', read_only=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'slug', 'description', 'icon', 'resources_count']


class ResourceSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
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

    def get_manager_name(self, obj) -> str:
        if obj.manager:
            return obj.manager.get_full_name() or obj.manager.email
        return 'Sin asignar'

    def validate_code(self, value):
        return value.strip().upper()
