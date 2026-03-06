import os
import django
import sys

sys.path.append('c:/Users/Sistemas/Documents/factora')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from core.security.models import Module

try:
    module = Module.objects.get(url='/pos/cash/movement/')
    print(f"Module: {module.name}")
    print(f"URL: {module.url}")
    print(f"Type: {module.module_type.name if module.module_type else 'None'}")
    print(f"Icon: {module.icon}")
    print(f"Permissions: {[p.codename for p in module.permissions.all()]}")
    
    from core.security.models import GroupModule
    gms = GroupModule.objects.filter(module=module)
    print("Groups:")
    for gm in gms:
        print(f"- {gm.group.name}")
        
except Module.DoesNotExist:
    print("Module not found.")
