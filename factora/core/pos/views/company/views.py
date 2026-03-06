import json

from django.http import HttpResponse
from django.views.generic import UpdateView

from config import settings
from core.pos.forms import CompanyForm, ScaleConfigurationForm, Company, ScaleConfiguration
from core.security.mixins import GroupPermissionMixin


class CompanyUpdateView(GroupPermissionMixin, UpdateView):
    template_name = 'company/create.html'
    form_class = CompanyForm
    model = Company
    permission_required = 'change_company'
    success_url = settings.LOGIN_REDIRECT_URL

    def get_object(self, queryset=None):
        return Company.objects.first() or Company()

    def post(self, request, *args, **kwargs):
        data = {}
        action = request.POST['action']
        try:
            if action == 'create_or_edit':
                instance = self.get_object()
                if instance.pk:
                    form = CompanyForm(request.POST, request.FILES, instance=instance)
                else:
                    form = CompanyForm(request.POST, request.FILES)
                data = form.save()
            else:
                data['error'] = 'No ha seleccionado ninguna opción'
        except Exception as e:
            data['error'] = str(e)
        return HttpResponse(json.dumps(data), content_type='application/json')

    def get_context_data(self, **kwargs):
        context = super().get_context_data()
        context['title'] = f'Configuración de la {self.model._meta.verbose_name}'
        context['list_url'] = self.success_url
        context['action'] = 'create_or_edit'
        return context


class ScaleConfigurationUpdateView(GroupPermissionMixin, UpdateView):
    template_name = 'scale_config/create.html'
    form_class = ScaleConfigurationForm
    model = ScaleConfiguration
    permission_required = 'change_scaleconfiguration'
    success_url = settings.LOGIN_REDIRECT_URL

    def get_object(self, queryset=None):
        return ScaleConfiguration.objects.first() or ScaleConfiguration()

    def post(self, request, *args, **kwargs):
        data = {}
        action = request.POST['action']
        try:
            if action == 'create_or_edit':
                instance = self.get_object()
                if instance.pk:
                    form = ScaleConfigurationForm(request.POST, instance=instance)
                else:
                    form = ScaleConfigurationForm(request.POST)
                data = form.save()
            else:
                data['error'] = 'No ha seleccionado ninguna opción'
        except Exception as e:
            data['error'] = str(e)
        return HttpResponse(json.dumps(data), content_type='application/json')

    def get_context_data(self, **kwargs):
        context = super().get_context_data()
        context['title'] = 'Configuración de la Balanza'
        context['list_url'] = self.success_url
        context['action'] = 'create_or_edit'
        return context
