from django.contrib import admin
from .models import Exploit


@admin.register(Exploit)
class ExploitAdmin(admin.ModelAdmin):
    list_display = ('titre', 'respects', 'date')