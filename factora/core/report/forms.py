from django import forms

from core.pos.models import Product
from core.user.models import User


class ReportForm(forms.Form):
    date_range = forms.CharField(widget=forms.TextInput(attrs={
        'class': 'form-control',
        'autocomplete': 'off'
    }), label='Buscar por rango de fechas')

    employee = forms.ModelChoiceField(widget=forms.Select(attrs={
        'class': 'form-control select2',
    }), queryset=User.objects.filter(groups__name__in=['Administrador', 'Cajero']).distinct(), label='Empleado', required=False)

    product = forms.ModelChoiceField(widget=forms.SelectMultiple(attrs={
        'class': 'form-control select2',
    }), queryset=Product.objects.all(), label='Producto')

