"""Registro de LoanRequest en Django Admin."""

from django.contrib import admin

from .models import LoanRequest


@admin.register(LoanRequest)
class LoanRequestAdmin(admin.ModelAdmin):
    list_display = ('resource', 'activity_title', 'requester', 'start_datetime', 'status', 'reviewed_by')
    list_filter = ('status', 'resource')
    search_fields = ('activity_title', 'requester__email', 'resource__name', 'resource__code')
