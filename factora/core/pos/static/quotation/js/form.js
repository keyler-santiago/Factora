var fv;
var select_customer;
var input_search_product, input_date_joined;
var tblProducts, tblSearchProducts;

var quotation = {
    detail: {
        tax: 0.00,
        subtotal_without_tax: 0.00,
        subtotal_with_tax: 0.00,
        total_discount: 0.00,
        subtotal: 0.00,
        total_tax: 0.00,
        total_amount: 0.00,
        products: []
    },
    addProduct: function (item) {
        var index = this.detail.products.findIndex(value => value.code === item.code);
        if (index === -1) {
            this.detail.products.push(item);
        } else {
            var product = this.detail.products[index];
            var increment = item.quantity ? item.quantity : (product.uses_scale ? 0.01 : 1);
            product.quantity += increment;
        }
        this.listProducts();
    },
    getProductId: function () {
        return this.detail.products.map(value => value.id);
    },
    saveLocal: function () {
        var customer_data = select_customer.select2('data');
        var customer = null;
        if (customer_data && customer_data.length > 0 && customer_data[0].id) {
            customer = {
                id: customer_data[0].id,
                text: customer_data[0].text
            };
        } else if (select_customer.val()) {
            customer = {
                id: select_customer.val(),
                text: select_customer.find('option:selected').text()
            };
        }
        var data = {
            products: this.detail.products,
            customer: customer
        };
        localStorage.setItem('quotation_data', JSON.stringify(data));
    },
    loadLocal: function () {
        var data = localStorage.getItem('quotation_data');
        if (data) {
            try {
                var parsedData = JSON.parse(data);
                if (parsedData.products && parsedData.products.length > 0) {
                    this.detail.products = parsedData.products;
                    this.totalCalculator();
                    this.listProducts();
                }
                if (parsedData.customer && parsedData.customer.id) {
                    if (select_customer.find("option[value='" + parsedData.customer.id + "']").length) {
                        select_customer.val(parsedData.customer.id).trigger('change');
                    } else {
                        var newOption = new Option(parsedData.customer.text, parsedData.customer.id, true, true);
                        select_customer.append(newOption).trigger('change');
                    }
                }
            } catch (e) {
                console.error("Error loading quotation data from localStorage", e);
            }
        }
    },
    clearLocal: function () {
        localStorage.removeItem('quotation_data');
    },
    listProducts: function () {
        this.totalCalculator();
        tblProducts = $('#tblProducts').DataTable({
            autoWidth: false,
            destroy: true,
            data: this.detail.products,
            // ordering: false,
            lengthChange: false,
            searching: false,
            paginate: false,
            columns: [
                {data: "id"},
                {data: "code"},
                {data: "name"},
                {data: "stock"},
                {data: "quantity"},
                {data: "current_price"},
                {data: "total_discount"},
                {data: "total_amount"},
            ],
            columnDefs: [
                {
                    targets: [-5],
                    class: 'text-center',
                    render: function (data, type, row) {
                        if (row.is_inventoried) {
                            if (row.stock > 0) {
                                return '<span class="badge badge-success badge-pill">' + row.stock + '</span>';
                            }
                            return '<span class="badge badge-danger badge-pill">' + row.stock + '</span>';
                        }
                        return '<span class="badge badge-secondary badge-pill">Sin stock</span>';
                    }
                },
                {
                    targets: [-4],
                    class: 'text-center',
                    width: '20%',
                    render: function (data, type, row) {
                        return '<input type="text" class="form-control" autocomplete="off" name="quantity" min="1" max="100000000000" data-decimals="0" step="1" value="' + row.quantity + '">';
                    }
                },
                {
                    targets: [-3],
                    class: 'text-center',
                    render: function (data, type, row) {
                        return '<input type="text" class="form-control" autocomplete="off" name="current_price" value="' + parseFloat(row.current_price).toFixed(0) + '">';
                    }
                },
                {
                    targets: [-2],
                    class: 'text-center',
                    width: '20%',
                    render: function (data, type, row) {
                        return '<input type="text" class="form-control" autocomplete="off" name="discount" value="' + parseFloat(row.discount).toFixed(0) + '">';
                    }
                },
                {
                    targets: [-1],
                    class: 'text-center',
                    render: function (data, type, row) {
                        return data.toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0});
                    }
                },
                {
                    targets: [0],
                    class: 'text-center',
                    render: function (data, type, row) {
                        return '<a rel="remove" class="btn btn-danger btn-xs btn-flat"><i class="fas fa-times"></i></a>';
                    }
                },
            ],
            rowCallback: function (row, data, index) {
                var tr = $(row).closest('tr');
                var inputQty = tr.find('input[name="quantity"]');
                var maxQty = data.is_inventoried ? Math.max(data.stock, 0) : 100000000000;
                if (data.is_inventoried && maxQty === 0) {
                    inputQty.val(0);
                    inputQty.prop('disabled', true);
                } else {
                    inputQty.TouchSpin({
                        min: 0,
                        max: maxQty > 0 ? maxQty : 100000000000,
                        step: 1,
                        decimals: 0,
                        forcestepdivisibility: 'none'
                    }).on('keypress', function (e) {
                        if (e.which === 13) {
                            e.preventDefault();
                            e.stopPropagation();
                            $(this).trigger('change');
                            return false;
                        }
                        return validate_text_box({'event': e, 'type': 'decimals'});
                    });
                }

                tr.find('input[name="current_price"]')
                    .TouchSpin({
                        min: 0,
                        max: 100000000000,
                        step: 1,
                        decimals: 0,
                        boostat: 5,
                        maxboostedstep: 10
                    })
                    .on('keypress', function (e) {
                        if (e.which === 13) {
                            e.preventDefault();
                            e.stopPropagation();
                            $(this).trigger('change');
                            return false;
                        }
                        return validate_text_box({'event': e, 'type': 'numbers'});
                    });

                tr.find('input[name="discount"]')
                    .TouchSpin({
                        min: 0,
                        max: 100,
                        step: 1,
                        decimals: 0,
                        forcestepdivisibility: 'none',
                        boostat: 5,
                        maxboostedstep: 10,
                        postfix: "0.00"
                    })
                    .on('keypress', function (e) {
                        if (e.which === 13) {
                            e.preventDefault();
                            e.stopPropagation();
                            $(this).trigger('change');
                            return false;
                        }
                        return validate_text_box({'event': e, 'type': 'decimals'});
                    });
                var pf = tr.find('input[name="discount"]').closest('.bootstrap-touchspin').find('.bootstrap-touchspin-postfix').children();
                pf.html(parseFloat(data.total_discount || 0).toFixed(0));
            },
            initComplete: function (settings, json) {
                $(this).wrap('<div class="dataTables_scroll"><div/>');
            }
        });
    },
    totalCalculator: function () {
        this.detail.products.forEach(function (value, index, array) {
            value.tax = parseFloat(value.tax_rate);
            value.subtotal = value.current_price * value.quantity;
            value.total_discount = value.subtotal * parseFloat((value.discount / 100));
            var net_after_discount = value.subtotal - value.total_discount;
            if (value.has_tax) {
                value.total_tax = parseFloat((net_after_discount - (net_after_discount / (1 + value.tax))).toFixed(3));
            } else {
                value.total_tax = 0;
            }
            value.price_with_tax = value.current_price;
            value.total_amount = net_after_discount;
        });

        var subtotal_without_tax = this.detail.products
            .filter(value => !value.has_tax)
            .reduce((a, b) => a + (b.total_amount || 0), 0);
        var subtotal_with_tax = this.detail.products
            .filter(value => value.has_tax)
            .reduce((a, b) => a + ((b.total_amount || 0) - (b.total_tax || 0)), 0);
        var total_tax = this.detail.products
            .filter(value => value.has_tax)
            .reduce((a, b) => a + (b.total_tax || 0), 0);
        var total_amount = this.detail.products.reduce((a, b) => a + (b.total_amount || 0), 0);

        this.detail.subtotal_without_tax = subtotal_without_tax;
        this.detail.subtotal_with_tax = subtotal_with_tax;
        this.detail.total_tax = parseFloat(total_tax.toFixed(2));
        this.detail.total_discount = this.detail.products.reduce((a, b) => a + (b.total_discount || 0), 0);
        this.detail.subtotal = this.detail.subtotal_without_tax + this.detail.subtotal_with_tax;
        this.detail.total_amount = total_amount;

        var fmt = function (v) {
            return Number(v || 0).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0});
        };
        $('input[name="subtotal_without_tax"]').val(fmt(this.detail.subtotal_without_tax));
        $('input[name="subtotal_with_tax"]').val(fmt(this.detail.subtotal_with_tax));
        $('input[name="tax"]').val(fmt(this.detail.tax));
        $('input[name="total_tax"]').val(fmt(this.detail.total_tax));
        $('input[name="total_discount"]').val(fmt(this.detail.total_discount));
        $('input[name="total_amount"]').val(fmt(this.detail.total_amount));
        this.saveLocal();
    }
};

document.addEventListener('DOMContentLoaded', function (e) {
    fv = FormValidation.formValidation(document.getElementById('frmForm'), {
            locale: 'es_ES',
            localization: FormValidation.locales.es_ES,
            plugins: {
                trigger: new FormValidation.plugins.Trigger(),
                submitButton: new FormValidation.plugins.SubmitButton(),
                bootstrap: new FormValidation.plugins.Bootstrap(),
                // excluded: new FormValidation.plugins.Excluded(),
                icon: new FormValidation.plugins.Icon({
                    valid: 'fa fa-check',
                    invalid: 'fa fa-times',
                    validating: 'fa fa-refresh',
                }),
            },
            fields: {
                customer: {
                    validators: {
                        notEmpty: {
                            message: 'Seleccione un cliente'
                        }
                    }
                },
                date_joined: {
                    validators: {
                        notEmpty: {
                            enabled: false,
                            message: 'La fecha es obligatoria'
                        },
                        date: {
                            format: 'YYYY-MM-DD',
                            message: 'La fecha no es válida'
                        }
                    }
                }
            },
        }
    )
        .on('core.element.validated', function (e) {
            if (e.valid) {
                const groupEle = FormValidation.utils.closest(e.element, '.form-group');
                if (groupEle) {
                    FormValidation.utils.classSet(groupEle, {
                        'has-success': false,
                    });
                }
                FormValidation.utils.classSet(e.element, {
                    'is-valid': false,
                });
            }
            const iconPlugin = fv.getPlugin('icon');
            const iconElement = iconPlugin && iconPlugin.icons.has(e.element) ? iconPlugin.icons.get(e.element) : null;
            iconElement && (iconElement.style.display = 'none');
        })
        .on('core.validator.validated', function (e) {
            if (!e.result.valid) {
                const messages = [].slice.call(fv.form.querySelectorAll('[data-field="' + e.field + '"][data-validator]'));
                messages.forEach((messageEle) => {
                    const validator = messageEle.getAttribute('data-validator');
                    messageEle.style.display = validator === e.validator ? 'block' : 'none';
                });
            }
        })
        .on('core.form.valid', function () {
            if (quotation.detail.products.length === 0) {
                return message_error('Debe tener al menos un item en el detalle de la venta');
            }
            var href_url = $(fv.form).attr('data-url');
            var params = new FormData(fv.form);
            params.append('products', JSON.stringify(quotation.detail.products));
            var args = {
                'params': params,
                'success': function (request) {
                    dialog_action({
                        'content': '¿Desea Imprimir la proforma?',
                        'success': function () {
                            window.open(request.print_url, '_blank');
                            location.href = href_url;
                        },
                        'cancel': function () {
                            location.href = href_url;
                        }
                    });
                }
            };
            submit_with_formdata(args);
        });
});

$(function () {
    select_customer = $('select[name="customer"]');
    input_search_product = $('input[name="search"]');
    input_date_joined = $('input[name="date_joined"]');

    $('.select2').select2({
        theme: 'bootstrap4',
        language: 'es',
    });

    // Customer

    select_customer.select2({
        theme: 'bootstrap4',
        language: 'es',
        allowClear: true,
        width: '100%',
        ajax: {
            delay: 250,
            type: 'POST',
            headers: {
                'X-CSRFToken': csrftoken
            },
            url: pathname,
            data: function (params) {
                return {
                    term: params.term,
                    action: 'search_customer'
                };
            },
            processResults: function (data) {
                return {
                    results: data
                };
            },
        },
        placeholder: 'Ingrese un nombre o número de cedula de un cliente',
        minimumInputLength: 1,
    })
        .on('select2:select', function (e) {
            fv.revalidateField('customer');
        })
        .on('select2:clear', function (e) {
            fv.revalidateField('customer');
        });

    $('.btnAddCustomer').on('click', function () {
        var url = $(this).data('url');
        var popupWindow = open_centered_popup(url, 600, 900);
        var checkInterval = setInterval(function () {
            if (popupWindow.closed) {
                clearInterval(checkInterval);
                handle_dynamic_local_storage('customer', select_customer, fv);
            }
        }, 500);
    });

    // quotation

    input_date_joined.datetimepicker({
        useCurrent: false,
        format: 'YYYY-MM-DD',
        locale: 'es',
        keepOpen: false,
    });

    input_date_joined.on('change.datetimepicker', function (e) {
        fv.revalidateField('date_joined');
    });

    $('i[data-field="customer"]').hide();
    $('i[data-field="input_search_product"]').hide();

    select_customer.on('change', function () {
        quotation.saveLocal();
    });

    // Product

    input_search_product.autocomplete({
        source: function (request, response) {
            $.ajax({
                url: pathname,
                data: {
                    'action': 'search_product',
                    'term': request.term,
                    'product_id': JSON.stringify(quotation.getProductId()),
                },
                dataType: "json",
                type: "POST",
                headers: {
                    'X-CSRFToken': csrftoken
                },
                beforeSend: function () {

                },
                success: function (data) {
                    response(data);
                }
            });
        },
        min_length: 3,
        delay: 300,
        select: function (event, ui) {
            event.preventDefault();
            $(this).blur();
            ui.item.quantity = ui.item.uses_scale ? 0.01 : 1;
            quotation.addProduct(ui.item);
            $(this).val('').focus();
        }
    });

    $('.btnClearProducts').on('click', function () {
        input_search_product.val('').focus();
    });

    $('#tblProducts tbody')
        .off()
        .on('change', 'input[name="quantity"]', function () {
            var tr = tblProducts.cell($(this).closest('td, li')).index();
            var product = quotation.detail.products[tr.row];
            var rawVal = $(this).val();
            var qty = parseFloat(rawVal);
            if (isNaN(qty) || qty <= 0) {
                qty = product.uses_scale ? 0.01 : 1;
            }
            if (product.is_inventoried) {
                var maxQty = Math.max(product.stock, 0);
                if (qty > maxQty && maxQty > 0) {
                    qty = maxQty;
                    message_error('No hay stock suficiente para este producto');
                }
            }
            product.quantity = qty;
            $(this).val(qty);
            quotation.totalCalculator();
            $('td:last', tblProducts.row(tr.row).node()).html(quotation.detail.products[tr.row].total_amount.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }));
            var rowNode = tblProducts.row(tr.row).node();
            var discountInput = $('input[name="discount"]', rowNode);
            discountInput.closest('.bootstrap-touchspin').find('.bootstrap-touchspin-postfix').children().html(quotation.detail.products[tr.row].total_discount.toFixed(0));
        })
        .on('change', 'input[name="current_price"]', function () {
            var tr = tblProducts.cell($(this).closest('td, li')).index();
            quotation.detail.products[tr.row].current_price = parseFloat($(this).val());
            quotation.totalCalculator();
            $('td:last', tblProducts.row(tr.row).node()).html(quotation.detail.products[tr.row].total_amount.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }));
            var rowNode = tblProducts.row(tr.row).node();
            var discountInput = $('input[name="discount"]', rowNode);
            discountInput.closest('.bootstrap-touchspin').find('.bootstrap-touchspin-postfix').children().html(quotation.detail.products[tr.row].total_discount.toFixed(0));
        })
        .on('change', 'input[name="discount"]', function () {
            var tr = tblProducts.cell($(this).closest('td, li')).index();
            quotation.detail.products[tr.row].discount = parseFloat($(this).val());
            quotation.totalCalculator();
            var parent = $(this).closest('.bootstrap-touchspin');
            parent.find('.bootstrap-touchspin-postfix').children().html(quotation.detail.products[tr.row].total_discount.toFixed(0));
            $('td:last', tblProducts.row(tr.row).node()).html(quotation.detail.products[tr.row].total_amount.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }));
        })
        .on('click', 'a[rel="remove"]', function () {
            var tr = tblProducts.cell($(this).closest('td, li')).index();
            quotation.detail.products.splice(tr.row, 1);
            tblProducts.row(tr.row).remove().draw();
            quotation.totalCalculator();
            input_search_product.focus();
        });

    $('.btnSearchProducts').on('click', function () {
        tblSearchProducts = $('#tblSearchProducts').DataTable({
            autoWidth: false,
            destroy: true,
            ajax: {
                url: pathname,
                type: 'POST',
                headers: {
                    'X-CSRFToken': csrftoken
                },
                data: {
                    'action': 'search_product',
                    'term': input_search_product.val(),
                    'product_id': JSON.stringify(quotation.getProductId()),
                },
                dataSrc: ""
            },
            columns: [
                {data: "code"},
                {data: "short_name"},
                {data: "pvp"},
                {data: "price_promotion"},
                {data: "stock"},
                {data: "id"},
            ],
            columnDefs: [
                {
                    targets: [-3, -4],
                    class: 'text-center',
                    render: function (data, type, row) {
                        return '$' + data.toFixed(4);
                    }
                },
                {
                    targets: [-2],
                    class: 'text-center',
                    render: function (data, type, row) {
                        if (row.is_inventoried) {
                            if (row.stock > 0) {
                                return '<span class="badge badge-success badge-pill">' + row.stock + '</span>';
                            }
                            return '<span class="badge badge-danger badge-pill">' + row.stock + '</span>';
                        }
                        return '<span class="badge badge-secondary badge-pill">Sin stock</span>';
                    }
                },
                {
                    targets: [-1],
                    class: 'text-center',
                    render: function (data, type, row) {
                        return '<a rel="add" class="btn btn-success btn-xs btn-flat"><i class="fas fa-plus"></i></a>';
                    }
                }
            ],
            rowCallback: function (row, data, index) {

            },
            initComplete: function (settings, json) {
                $(this).wrap('<div class="dataTables_scroll"><div/>');
            }
        });
        $('#myModalSearchProducts').modal('show');
    });

    $('#tblSearchProducts tbody')
        .off()
        .on('click', 'a[rel="add"]', function () {
            var row = tblSearchProducts.row($(this).parents('tr')).data();
            row.quantity = row.uses_scale ? 0.01 : 1;
            quotation.addProduct(row);
            tblSearchProducts.row($(this).parents('tr')).remove().draw();
        });

    $('.btnRemoveAllProducts').on('click', function () {
        if (quotation.detail.products.length === 0) return false;
        dialog_action({
            'content': '¿Estas seguro de eliminar todos los items de tu detalle?',
            'success': function () {
                quotation.detail.products = [];
                quotation.listProducts();
                quotation.clearLocal();
                input_search_product.val('').focus();
            },
            'cancel': function () {

            }
        });
    });

    // Barcode

    $(document).on('keypress', function (e) {
        if (e.which === 13) {
            e.preventDefault();
            execute_ajax_request({
                'params': {
                    'action': 'search_product_code',
                    'code': input_search_product.val()
                },
                'success': function (request) {
                    input_search_product.autocomplete('close');
                    if (!$.isEmptyObject(request)) {
                        if (request.is_inventoried && request.stock <= 0) {
                            return message_error('El stock de este producto no es suficiente');
                        }
                        request.quantity = request.uses_scale ? 0.01 : 1;
                        quotation.addProduct(request);
                        input_search_product.val('').focus();
                    } else {
                        message_error('El producto no fue encontrado');
                    }
                }
            });
        }
    });

    quotation.loadLocal();
    setTimeout(function () {
        input_search_product.focus();
    }, 500);
});
