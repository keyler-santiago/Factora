import os
import django

# 1. Configurar el entorno de Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from core.security.models import ModuleType, Module, Group, GroupModule

def register_module():
    try:
        # 2. Obtener el Tipo de Módulo 'Reportes'
        try:
            module_type = ModuleType.objects.get(name='Reportes')
            print(f"Tipo de Módulo encontrado: {module_type.name}")
        except ModuleType.DoesNotExist:
            print("Error: No se encontró el Tipo de Módulo 'Reportes'.")
            return

        # 3. Crear o actualizar el Módulo 'Inventario'
        module_name = 'Inventario'
        module_url = '/report/inventory/'
        module_icon = 'fas fa-chart-bar'
        module_description = 'Permite ver el reporte de inventario actual'

        module, created = Module.objects.get_or_create(
            url=module_url,
            defaults={
                'name': module_name,
                'module_type': module_type,
                'icon': module_icon,
                'description': module_description
            }
        )
        
        if created:
            print(f"Módulo creado exitosamente: {module.name}")
        else:
            print(f"El módulo ya existe: {module.name}")
            # Asegurar que los datos estén actualizados
            if module.module_type != module_type or module.name != module_name or module.icon != module_icon:
                module.module_type = module_type
                module.name = module_name
                module.icon = module_icon
                module.description = module_description
                module.save()
                print("Módulo actualizado con los datos correctos.")

        # 4. Asignar el módulo al Grupo 'Administrador'
        group_name = 'Administrador'
        try:
            group = Group.objects.get(name=group_name)
            print(f"Grupo encontrado: {group.name}")
            
            group_module, gm_created = GroupModule.objects.get_or_create(
                module=module,
                group=group
            )
            
            if gm_created:
                print(f"Módulo '{module.name}' asignado al grupo '{group.name}'.")
            else:
                print(f"El módulo '{module.name}' ya estaba asignado al grupo '{group.name}'.")

        except Group.DoesNotExist:
            print(f"Error: No se encontró el grupo '{group_name}'.")

    except Exception as e:
        print(f"Ocurrió un error inesperado: {e}")

if __name__ == '__main__':
    register_module()
