from django import template

register = template.Library()


@register.filter(name="fmt_qty")
def fmt_qty(value, max_decimals=3):
    try:
        decimals = int(max_decimals)
    except Exception:
        decimals = 3
    try:
        f = float(str(value).replace(',', '.'))
    except (TypeError, ValueError):
        return value
    s = f"{f:.{decimals}f}"
    s = s.rstrip('0').rstrip('.')
    return s


@register.filter(name="fmt_num")
def fmt_num(value, decimals=0):
    """
    Formats a number with thousands separators and a fixed number of decimals.
    Uses comma as thousands separator and dot as decimal separator.
    """
    try:
        d = float(str(value).replace(',', '.'))
    except (TypeError, ValueError):
        return value
    try:
        decs = int(decimals)
    except Exception:
        decs = 0
    formatted = f"{d:,.{decs}f}"
    return formatted
