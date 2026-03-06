var fv;
var input_birthdate;

var colombia_cities = {
    'AMAZONAS': ['LETICIA', 'PUERTO NARIÑO'],
    'ANTIOQUIA': ['MEDELLIN', 'BELLO', 'ITAGUI', 'ENVIGADO', 'APARTADO', 'RIONEGRO', 'TURBO', 'CAUCASIA'],
    'ARAUCA': ['ARAUCA', 'SARAVENA', 'TAME', 'FORTUL', 'ARAUQUITA', 'CRAVONORTE', 'PUERTO RONDON'],
    'ATLANTICO': ['BARRANQUILLA', 'SOLEDAD', 'MALAMBO', 'SABANALARGA'],
    'BOLIVAR': ['CARTAGENA', 'MAGANGUE', 'TURBACO', 'EL CARMEN DE BOLIVAR'],
    'BOYACA': ['TUNJA', 'SOGAMOSO', 'DUITAMA', 'CHIQUINQUIRA'],
    'CALDAS': ['MANIZALES', 'LA DORADA', 'CHINCHINA', 'RIOSUCIO'],
    'CAQUETA': ['FLORENCIA', 'SAN VICENTE DEL CAGUAN'],
    'CASANARE': ['YOPAL', 'AGUAZUL', 'VILLANUEVA'],
    'CAUCA': ['POPAYAN', 'SANTANDER DE QUILICHAO', 'EL TAMBO'],
    'CESAR': ['VALLEDUPAR', 'AGUACHICA', 'AGUSTIN CODAZZI'],
    'CHOCO': ['QUIBDO', 'ISTMINA'],
    'CORDOBA': ['MONTERIA', 'LORICA', 'SAHAGUN', 'CERETE'],
    'CUNDINAMARCA': ['SOACHA', 'FUSAGASUGA', 'FACATATIVA', 'CHIA', 'ZIPAQUIRA', 'GIRARDOT', 'MOSQUERA'],
    'GUAINIA': ['INIRIDA'],
    'GUAVIARE': ['SAN JOSE DEL GUAVIARE'],
    'HUILA': ['NEIVA', 'PITALITO', 'GARZON', 'LA PLATA'],
    'LA GUAJIRA': ['RIOHACHA', 'MAICAO', 'URIBIA'],
    'MAGDALENA': ['SANTA MARTA', 'CIENAGA', 'ZONA BANANERA'],
    'META': ['VILLAVICENCIO', 'ACACIAS', 'GRANADA'],
    'NARIÑO': ['PASTO', 'TUMACO', 'IPIALES'],
    'NORTE DE SANTANDER': ['CUCUTA', 'OCAÑA', 'VILLA DEL ROSARIO', 'LOS PATIOS'],
    'PUTUMAYO': ['MOCOA', 'PUERTO ASIS'],
    'QUINDIO': ['ARMENIA', 'CALARCA', 'LA TEBAIDA'],
    'RISARALDA': ['PEREIRA', 'DOSQUEBRADAS', 'SANTA ROSA DE CABAL'],
    'SAN ANDRES Y PROVIDENCIA': ['SAN ANDRES', 'PROVIDENCIA'],
    'SANTANDER': ['BUCARAMANGA', 'FLORIDABLANCA', 'BARRANCABERMEJA', 'GIRON', 'PIEDECUESTA'],
    'SUCRE': ['SINCELEJO', 'COROZAL'],
    'TOLIMA': ['IBAGUE', 'ESPINAL', 'MELGAR'],
    'VALLE DEL CAUCA': ['CALI', 'BUENAVENTURA', 'PALMIRA', 'TULUA', 'YUMBO', 'CARTAGO', 'JAMUNDI'],
    'VAUPES': ['MITU'],
    'VICHADA': ['PUERTO CARREÑO'],
    'BOGOTA': ['BOGOTA, D.C.']
};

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
                names: {
                    validators: {
                        notEmpty: {},
                        stringLength: {
                            min: 2,
                        },
                    }
                },
                dni: {
                    validators: {
                        notEmpty: {},
                        remote: {
                            url: pathname,
                            data: function () {
                                return {
                                    dni: fv.form.querySelector('[name="dni"]').value,
                                    field: 'dni',
                                    action: 'validate_data'
                                };
                            },
                            message: 'El número de cédula ya se encuentra registrado',
                            method: 'POST',
                            headers: {
                                'X-CSRFToken': csrftoken
                            },
                        }
                    }
                },
                mobile: {
                    validators: {
                        notEmpty: {},
                        stringLength: {
                            min: 7
                        },
                        digits: {}
                    }
                },
                email: {
                    validators: {
                        notEmpty: {},
                        stringLength: {
                            min: 5
                        },
                        regexp: {
                            regexp: /^([a-z0-9_\.-]+)@([\da-z\.-]+)\.([a-z\.]{2,6})$/i,
                            message: 'El formato email no es correcto'
                        }
                    }
                },
                address: {
                    validators: {
                        notEmpty: {},
                        stringLength: {
                            min: 4,
                        }
                    }
                },
                birthdate: {
                    validators: {
                        date: {
                            format: 'YYYY-MM-DD',
                            message: 'La fecha no es válida'
                        }
                    },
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
                },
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
            var args = {
                'params': new FormData(fv.form),
                'form': fv.form
            };

            if (window.opener) {
                args['success'] = function (request) {
                    localStorage.setItem('customer', JSON.stringify(request));
                    window.close();
                }
            }

            submit_with_formdata(args);
        });
});

$(function () {
    input_birthdate = $('input[name="birthdate"]');

    input_birthdate.datetimepicker({
        useCurrent: false,
        format: 'YYYY-MM-DD',
        locale: 'es',
        keepOpen: false,
    });

    input_birthdate.on('change.datetimepicker', function (e) {
        fv.revalidateField('birthdate');
    });

    $('input[name="names"]').on('keypress', function (e) {
        return validate_text_box({'event': e, 'type': 'letters'});
    });

    $('input[name="dni"]').on('keypress', function (e) {
        return validate_text_box({'event': e, 'type': 'numbers'});
    });

    $('input[name="mobile"]').on('keypress', function (e) {
        return validate_text_box({'event': e, 'type': 'numbers'});
    });

    var select_department = $('#id_department');
    var select_city = $('#id_city');

    function load_cities(keep_current) {
        var id = select_department.val();
        var current_city = select_city.val();
        var initial_city = $('#initial_city').val();
        
        if (keep_current && initial_city && !current_city) {
            current_city = initial_city;
        }

        var options = '<option value="">---------</option>';
        if (id !== '') {
            var cities = colombia_cities[id];
            if (cities) {
                $.each(cities, function (key, value) {
                    var selected = '';
                    if (keep_current && value === current_city) {
                        selected = 'selected';
                    }
                    options += '<option value="' + value + '" ' + selected + '>' + value + '</option>';
                });
            }
        }
        select_city.html(options);
        // Refresh Select2
        select_city.trigger('change.select2');
    }

    select_department.on('change', function () {
        load_cities(false);
    });

    if (select_department.val()) {
        load_cities(true);
    }

    $('input[name="dni"]').focus();
});
