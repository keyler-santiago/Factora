import os
import django
import sys

sys.path.append('c:/Users/Sistemas/Documents/factora')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from core.security.models import ModuleType, Group

print("Module Types:")
for mt in ModuleType.objects.all():
    print(f"- {mt.name} (ID: {mt.id})")

print("\nGroups:")
for g in Group.objects.all():
    print(f"- {g.name} (ID: {g.id})")
