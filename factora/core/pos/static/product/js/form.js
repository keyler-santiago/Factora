var fv;
var input_is_inventoried;

document.addEventListener('DOMContentLoaded', function (e) {
    fv = FormValidation.formValidation(document.getElementById('frmForm'), {
            locale: 'es_ES',
            localization: FormValidation.locales.es_ES,
            plugins: {
                trigger: new FormValidation.plugins.Trigger(),
                submitButton: new FormValidation.plugins.SubmitButton(),
                bootstrap: new FormValidation.plugins.Bootstrap(),
                icon: new FormValidation.plugins.Icon({
                    valid: 'fa fa-check',
                    invalid: 'fa fa-times',
                    validating: 'fa fa-refresh',
                }),
            },
            fields: {
                name: {
                    validators: {
                        notEmpty: {},
                        stringLength: {
                            min: 2,
                        }
                    }
                },
                code: {
                    validators: {
                        notEmpty: {},
                        stringLength: {
                            min: 2,
                        },
                        remote: {
                            url: pathname,
                            data: function () {
                                return {
                                    field: 'code',
                                    code: fv.form.querySelector('[name="code"]').value,
                                    action: 'validate_data'
                                };
                            },
                            message: 'El código del producto ya se encuentra registrado',
                            method: 'POST',
                            headers: {
                                'X-CSRFToken': csrftoken
                            },
                        }
                    }
                },
                description: {
                    validators: {
                        // notEmpty: {},
                    }
                },
                category: {
                    validators: {
                        notEmpty: {
                            message: 'Seleccione una categoría'
                        },
                    }
                },
                base_price: {
                    validators: {
                        notEmpty: {},
                        callback: {
                            message: 'El valor no es un número',
                            callback: function (input) {
                                var value = input.value;
                                if (value === '') {
                                    return true;
                                }
                                value = value.replace(/,/g, '');
                                return !isNaN(value) && !isNaN(parseFloat(value));
                            }
                        }
                    }
                },
                price: {
                    validators: {
                        notEmpty: {},
                        callback: {
                            message: 'El valor no es un número',
                            callback: function (input) {
                                var value = input.value;
                                if (value === '') {
                                    return true;
                                }
                                value = value.replace(/,/g, '');
                                return !isNaN(value) && !isNaN(parseFloat(value));
                            }
                        }
                    }
                },
                utility: {
                    validators: {
                        notEmpty: {},
                        callback: {
                            message: 'El valor no es un número',
                            callback: function (input) {
                                var value = input.value;
                                if (value === '') {
                                    return true;
                                }
                                value = value.replace(/,/g, '');
                                return !isNaN(value) && !isNaN(parseFloat(value));
                            }
                        }
                    }
                },
                pvp: {
                    validators: {
                        notEmpty: {},
                        callback: {
                            message: 'El valor no es un número',
                            callback: function (input) {
                                var value = input.value;
                                if (value === '') {
                                    return true;
                                }
                                value = value.replace(/,/g, '');
                                return !isNaN(value) && !isNaN(parseFloat(value));
                            }
                        }
                    }
                },
                image: {
                    validators: {
                        file: {
                            extension: 'jpeg,jpg,png',
                            type: 'image/jpeg,image/png',
                            maxFiles: 1,
                            message: 'Introduce una imagen válida'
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
            var params = new FormData(fv.form);
            params.set('price', fv.form.querySelector('[name="price"]').value.replace(/,/g, ''));
            params.set('pvp', fv.form.querySelector('[name="pvp"]').value.replace(/,/g, ''));
            var args = {
                'params': params,
                'form': fv.form
            };
            submit_with_formdata(args);
        });
});

$(function () {
    input_is_inventoried = $('input[name="is_inventoried"]');

    $('.select2').select2({
        theme: 'bootstrap4',
        language: 'es'
    });

    $('select[name="category"]').on('change', function () {
        fv.revalidateField('category');
    });

    $('input[name="pvp"]')
        .TouchSpin({
            min: 0,
            max: 10000000000,
            step: 1,
            decimals: 0,
            boostat: 5,
            maxboostedstep: 10,
            prefix: '$'
        })
        .on('change touchspin.on.min touchspin.on.max', function () {
            calculate_utility();
            fv.revalidateField('pvp');
        })
        .on('keypress', function (e) {
            return validate_text_box({'event': e, 'type': 'numbers'});
        });

    input_is_inventoried.on('change', function () {
        var container = $(this).closest('.container-fluid').find('input[name="price"]').closest('.form-group');
        $(container).show();
        if (!this.checked) {
            $(container).hide();
        }
    });

    input_is_inventoried.trigger('change');

    $('input[name="code"]')
        .on('keypress', function (e) {
            return validate_text_box({'event': e, 'type': 'numbers_letters'});
        })
        .on('keyup', function (e) {
            var value = $(this).val();
            $(this).val(value.toUpperCase());
        });

    $('i[data-field="price"]').hide();
    $('i[data-field="pvp"]').hide();
    $('i[data-field="base_price"]').hide();
    $('i[data-field="utility"]').hide();

    $('input[name="base_price"]')
        .TouchSpin({
            min: 0,
            max: 10000000000,
            step: 1,
            decimals: 0,
            boostat: 5,
            maxboostedstep: 10,
            prefix: '$'
        })
        .on('change touchspin.on.min touchspin.on.max', function () {
            calculate_price();
            fv.revalidateField('base_price');
        })
        .on('keypress', function (e) {
            return validate_text_box({'event': e, 'type': 'numbers'});
        });

    $('select[name="tax_rate"]').on('change', function () {
        calculate_price();
    });

    $('input[name="price"]')
        .TouchSpin({
            min: 0,
            max: 10000000000,
            step: 1,
            decimals: 0,
            boostat: 5,
            maxboostedstep: 10,
            prefix: '$'
        })
        .on('change touchspin.on.min touchspin.on.max', function () {
            calculate_pvp();
            calculate_base_price();
            fv.revalidateField('price');
        })
        .on('keypress', function (e) {
            return validate_text_box({'event': e, 'type': 'numbers'});
        });

    $('input[name="utility"]')
        .TouchSpin({
            min: 0,
            max: 100,
            step: 1,
            decimals: 0,
            boostat: 5,
            maxboostedstep: 10,
            postfix: '%'
        })
        .on('change touchspin.on.min touchspin.on.max', function () {
            calculate_pvp();
            fv.revalidateField('utility');
        })
        .on('keypress', function (e) {
            return validate_text_box({'event': e, 'type': 'numbers'});
        });

    function calculate_price() {
        var base_price = $('input[name="base_price"]').val();
        var tax_rate = $('select[name="tax_rate"]').val();
        if (base_price !== '' && tax_rate !== '') {
            base_price = parseFloat(base_price.replace(/,/g, ''));
            tax_rate = parseFloat(tax_rate);
            if (!isNaN(base_price) && !isNaN(tax_rate)) {
                var price = base_price * (1 + tax_rate);
                $('input[name="price"]').val(Math.round(price));
                $('input[name="price"]').trigger('change');
            }
        }
    }

    function calculate_pvp() {
        var price = $('input[name="price"]').val();
        var utility = $('input[name="utility"]').val();
        if (price !== '' && utility !== '') {
            price = parseFloat(price.replace(/,/g, ''));
            utility = parseFloat(utility);
            if (!isNaN(price) && !isNaN(utility)) {
                var pvp = price * (1 + utility / 100);
                $('input[name="pvp"]').val(Math.round(pvp));
                // $('input[name="pvp"]').trigger('change'); // Prevent triggering change to avoid loop
            }
        }
    }

    function calculate_utility() {
        var price = $('input[name="price"]').val();
        var pvp = $('input[name="pvp"]').val();
        if (price !== '' && pvp !== '') {
            price = parseFloat(price.replace(/,/g, ''));
            pvp = parseFloat(pvp.replace(/,/g, ''));
            if (!isNaN(price) && !isNaN(pvp) && price > 0) {
                var utility = ((pvp / price) - 1) * 100;
                $('input[name="utility"]').val(Math.round(utility));
            }
        }
    }

    function calculate_base_price() {
        var price = $('input[name="price"]').val();
        var tax_rate = $('select[name="tax_rate"]').val();
        if (price !== '' && tax_rate !== '') {
            price = parseFloat(price.replace(/,/g, ''));
            tax_rate = parseFloat(tax_rate);
            if (!isNaN(price) && !isNaN(tax_rate)) {
                var base_price = price / (1 + tax_rate);
                $('input[name="base_price"]').val(Math.round(base_price));
            }
        }
    }
});
