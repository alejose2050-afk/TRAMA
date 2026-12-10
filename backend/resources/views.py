"""Vistas API REST para catálogo y gestión de recursos universitarios."""

from django.db.models import Q
from rest_framework import viewsets
from rest_framework.permissions import AllowAny, IsAuthenticated

from users.permissions import IsManagerOrAdmin

from .models import Category, Resource
from .serializers import CategorySerializer, ResourceSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    """Listado público de categorías para resumen; creación y edición solo para Gestor o Admin."""

    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [AllowAny()]
        return [IsManagerOrAdmin()]


class ResourceViewSet(viewsets.ModelViewSet):
    """Catálogo detallado para usuarios autenticados; gestión CRUD solo para Gestor o Admin."""

    serializer_class = ResourceSerializer

    def get_queryset(self):
        qs = Resource.objects.select_related('category', 'manager').all()
        category = self.request.query_params.get('category')
        status_param = self.request.query_params.get('status')
        search = self.request.query_params.get('search')

        if category:
            qs = qs.filter(category_id=category)
        if status_param:
            qs = qs.filter(status=status_param)
        if search:
            qs = qs.filter(
                Q(name__icontains=search)
                | Q(code__icontains=search)
                | Q(location__icontains=search)
            )
        return qs

    def get_permissions(self):
        if self.action in ('list', 'retrieve'):
            return [IsAuthenticated()]
        return [IsManagerOrAdmin()]

    def perform_create(self, serializer):
        if not serializer.validated_data.get('manager'):
            serializer.save(manager=self.request.user)
        else:
            serializer.save()
