import os
import django

# Configurar entorno de Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth.models import Group
from django.contrib.auth.models import Permission
from core.security.models import Module, GroupModule


def main():
    name = 'Administración'
    url = '/pos/scale/configuration/update/'
    icon = 'fas fa-balance-scale'
    description = 'Permite configurar parámetros generales de la balanza'

    # Crear/actualizar módulo
    module, created = Module.objects.get_or_create(
        url=url,
        defaults={
            'name': name,
            'icon': icon,
            'description': description,
            'module_type': None,
        }
    )
    if not created:
        changed = False
        if module.name != name:
            module.name = name
            changed = True
        if module.icon != icon:
            module.icon = icon
            changed = True
        if module.description != description:
            module.description = description
            changed = True
        if changed:
            module.save()

    # Agregar permiso (si existe) al módulo
    perm = Permission.objects.filter(codename='change_scaleconfiguration').first()
    if perm and not module.permissions.filter(id=perm.id).exists():
        module.permissions.add(perm)

    # Vincular módulo a los grupos que ya tienen el módulo de 'Compañia'
    company_module = Module.objects.filter(url='/pos/company/update/').first()
    target_groups = set()
    if company_module:
        for gm in GroupModule.objects.filter(module=company_module):
            target_groups.add(gm.group)

    # También incluir el grupo 'Administrador' si existe
    admin_group = Group.objects.filter(name='Administrador').first()
    if admin_group:
        target_groups.add(admin_group)

    for group in target_groups:
        GroupModule.objects.get_or_create(group=group, module=module)

    print(f"Módulo '{module.name}' registrado y asignado a {len(target_groups)} grupo(s).")


if __name__ == '__main__':
    main()
