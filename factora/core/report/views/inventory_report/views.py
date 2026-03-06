import json

from django.contrib.auth.mixins import LoginRequiredMixin
from django.http import HttpResponse
from django.views.generic import ListView

from core.pos.models import Product
from core.report.forms import ReportForm
from core.security.mixins import GroupModuleMixin


class InventoryReportView(GroupModuleMixin, ListView):
    model = Product
    template_name = 'inventory_report/report.html'

    def post(self, request, *args, **kwargs):
        action = request.POST['action']
        data = {}
        try:
            if action == 'search':
                data = []
                # No filters required for now, return all products
                for i in self.model.objects.all():
                    item = i.as_dict()
                    item['total_purchase'] = float(i.price) * i.stock
                    item['total_sale'] = float(i.pvp) * i.stock
                    data.append(item)
            else:
                data['error'] = 'No ha seleccionado ninguna opción'
        except Exception as e:
            data['error'] = str(e)
        return HttpResponse(json.dumps(data), content_type='application/json')

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Consulta de Inventario'
        # No date filter needed, passing None or custom form if needed.
        # ReportForm usually has date fields. Since this is inventory snapshot, 
        # dates might not be relevant, but I'll leave it empty or hide fields in JS.
        context['form'] = ReportForm() 
        return context
