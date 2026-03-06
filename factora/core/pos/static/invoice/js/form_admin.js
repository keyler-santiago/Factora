var fv;
var select_customer, select_payment_type, select_payment_method;
var input_search_product, input_date_joined, input_end_credit, input_cash, input_change, input_transaction, input_general_discount;
var input_payment_cash, input_payment_change, input_payment_total;
var tblProducts, tblSearchProducts;
var scaleProduct = null;
var scalePort = null;
var scaleReader = null;
var scaleReading = false;
var scaleReadableStreamClosed = null;
var scaleDisconnecting = null;
var activeReadingPromise = null;
var scaleConfig = typeof scale_config !== 'undefined' && scale_config ? scale_config : {};
var payment_confirmed = false;

var invoice = {
    detail: {
        tax: 0.00,
        subtotal_without_tax: 0.00,
        subtotal_with_tax: 0.00,
        total_discount: 0.00,
        subtotal: 0.00,
        total_tax: 0.00,
        total_amount: 0.00,
        products: [],
        additional_info: [],
    },
    getScrollY: function () {
        var table = document.getElementById('tblProducts');
        if (!table) return '200px';
        var vh = window.innerHeight || document.documentElement.clientHeight;
        var rect = table.getBoundingClientRect();
        var top = rect.top;
        var paymentBar = document.querySelector('.invoice-topbar');
        var paymentHeight = paymentBar ? paymentBar.offsetHeight : 0;
        var cardFooter = document.querySelector('#frmForm .card-footer');
        var cardFooterHeight = cardFooter ? cardFooter.offsetHeight : 0;
        var pageFooter = document.querySelector('.main-footer');
        var footerHeight = pageFooter ? pageFooter.offsetHeight : 0;
        var margin = 16;
        var h = Math.max(120, vh - top - paymentHeight - cardFooterHeight - footerHeight - margin);
        return h + 'px';
    },
    adjustTableScroll: function () {
        var h = this.getScrollY();
        if (tblProducts && tblProducts.settings) {
            tblProducts.settings()[0].oScroll.sY = h;
            var body = document.querySelector('#tblProducts_wrapper .dataTables_scrollBody');
            if (body) {
                body.style.maxHeight = h;
                body.style.height = h;
            }
            tblProducts.columns.adjust().draw(false);
        }
    },
    addProduct: function (item) {
            var index = this.detail.products.findIndex(value => value.code === item.code);
            if (index === -1) {
                item.quantity = parseFloat(String(item.quantity || 1).replace(',', '.'));
                this.detail.products.unshift(item);
            } else {
                var product = this.detail.products[index];
                var increment = item.quantity ? parseFloat(String(item.quantity).replace(',', '.')) : 1;
                product.quantity += increment;
                this.detail.products.splice(index, 1);
                this.detail.products.unshift(product);
            }
            this.listProducts();
        },
    getProductId: function () {
        return this.detail.products.map(value => value.id);
    },
    listProducts: function () {
        this.totalCalculator();
        $('input[name="products_count"]').val(this.detail.products.length);
        tblProducts = $('#tblProducts').DataTable({
            autoWidth: false,
            destroy: true,
            data: this.detail.products,
            ordering: false,
            lengthChange: false,
            searching: false,
            paginate: false,
            info: false,
            scrollY: this.getScrollY(),
            scrollCollapse: true,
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
                    targets: [0],
                    class: 'text-center',
                    width: '5%',
                    render: function (data, type, row) {
                        return '<a rel="remove" class="btn btn-danger btn-xs btn-flat"><i class="fas fa-times"></i></a>';
                    }
                },
                {
                    targets: [1],
                    width: '10%',
                    class: 'text-center',
                },
                {
                    targets: [2],
                    width: '20%',
                },
                {
                    targets: [3],
                    class: 'text-center',
                    width: '10%',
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
                    targets: [4],
                    class: 'text-center',
                    width: '15%',
                    render: function (data, type, row) {
                        var decimals = row.uses_scale ? 3 : 0;
                        var step = row.uses_scale ? 0.001 : 1;
                        return '<input type="text" class="form-control form-control-sm" autocomplete="off" name="quantity" min="0.001" max="100000000000" data-decimals="' + decimals + '" step="' + step + '" value="' + row.quantity + '">';
                    }
                },
                {
                    targets: [5],
                    class: 'text-center',
                    width: '15%',
                    render: function (data, type, row) {
                        return '<input type="text" class="form-control form-control-sm" autocomplete="off" name="current_price" value="' + parseFloat(row.current_price).toFixed(0) + '">';
                    }
                },
                {
                    targets: [6],
                    class: 'text-center',
                    width: '15%',
                    render: function (data, type, row) {
                        return '<input type="text" class="form-control form-control-sm" autocomplete="off" name="discount" value="' + parseFloat(row.discount).toFixed(0) + '">';
                    }
                },
                {
                    targets: [7],
                    class: 'text-center',
                    width: '20%',
                    render: function (data, type, row) {
                        return data.toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0});
                    }
                },
            ],
            rowCallback: function (row, data, index) {
                var tr = $(row).closest('tr');
                var maxQty = data.is_inventoried ? Math.max(data.stock, 0) : 100000000000;
                var inputQty = tr.find('input[name="quantity"]');
                if (data.is_inventoried && maxQty === 0) {
                    inputQty.val(0);
                    inputQty.prop('disabled', true);
                } else {
                    inputQty.TouchSpin({
                        min: 0,
                        max: maxQty > 0 ? maxQty : 100000000000,
                        step: data.uses_scale ? 0.001 : 1,
                        decimals: data.uses_scale ? 3 : 0,
                        forcestepdivisibility: 'none'
                    }).on('keypress', function (e) {
                        if (e.which === 13) {
                            e.preventDefault();
                            e.stopPropagation();
                            $(this).trigger('change');
                            return false;
                        }
                        if (e.which === 44) {
                            e.preventDefault();
                            var start = this.selectionStart;
                            var end = this.selectionEnd;
                            var val = $(this).val();
                            $(this).val(val.substring(0, start) + '.' + val.substring(end));
                            this.selectionStart = this.selectionEnd = start + 1;
                            return false;
                        }
                        return validate_text_box({'event': e, 'type': 'decimals'});
                    }).on('blur', function () {
                        var v = $(this).val();
                        if (v.indexOf(',') !== -1) {
                            v = v.replace(/,/g, '.');
                        }
                        $(this).val(parseFloat(v || 0));
                    });
                    // Initial cleanup for trailing zeros
                    var initialVal = inputQty.val();
                    if (initialVal.indexOf('.') !== -1) {
                        inputQty.val(parseFloat(initialVal));
                    }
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
                tr.find('input[name="current_price"]').closest('.bootstrap-touchspin').addClass('input-group-sm');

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
                tr.find('input[name="discount"]').closest('.bootstrap-touchspin').addClass('input-group-sm');
                var pf = tr.find('input[name="discount"]').closest('.bootstrap-touchspin').find('.bootstrap-touchspin-postfix').children();
                pf.html(parseFloat(data.total_discount || 0).toFixed(0));
            }
        });
        this.adjustTableScroll();
    },
    toggleInputVisibility: function (inputs) {
        inputs.forEach(function (value, index, array) {
            if (value.enable) {
                $(input_transaction[value.index]).removeClass('d-none');
            } else {
                $(input_transaction[value.index]).addClass('d-none');
            }
        });
    },
    togglePaymentVisibility: function (type) {
        var wrapCash = $('input[name="cash"]').closest('div.form-input');
        var wrapChange = $('input[name="change"]').closest('div.form-input');
        var wrapEndCredit = $('#end-credit-container');
        if (type === 'efectivo') {
            wrapCash.removeClass('d-none').show().css('display', 'block');
            wrapChange.removeClass('d-none').show().css('display', 'block');
            wrapEndCredit.addClass('d-none').hide().css('display', 'none');
        } else if (type === 'credito') {
            wrapCash.addClass('d-none').hide().css('display', 'none');
            wrapChange.addClass('d-none').hide().css('display', 'none');
            wrapEndCredit.removeClass('d-none').show().css('display', 'block');
        }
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
        
        var general_discount = parseFloat(input_general_discount.val()) || 0.00;
        this.detail.general_discount = general_discount;
        this.detail.total_amount = Math.max(total_amount - general_discount, 0);

        var fmt = function (v) {
            return Number(v || 0).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0});
        };
        $('input[name="subtotal_without_tax"]').val(fmt(this.detail.subtotal_without_tax));
        $('input[name="subtotal_with_tax"]').val(fmt(this.detail.subtotal_with_tax));
        $('input[name="tax"]').val(fmt(this.detail.tax));
        $('input[name="total_tax"]').val(fmt(this.detail.total_tax));
        $('input[name="total_discount"]').val(fmt(this.detail.total_discount));
        $('input[name="total_amount"]').val(fmt(this.detail.total_amount));
        
        // Update POS Display
        var display_discount = this.detail.total_discount + general_discount;
        $('#display_total_discount').text(fmt(display_discount));
        $('#display_subtotal_with_tax').text(fmt(this.detail.subtotal));
        $('#display_total_tax').text(fmt(this.detail.total_tax));

        $('#total_footer').text(Math.round(this.detail.total_amount).toLocaleString('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }));
        if (this.detail.products.length > 0) {
            $('#total_container').show();
            $('#total_label').text('TOTAL').removeClass('bg-danger').addClass('bg-primary');
            $('#total_footer').parent().removeClass('text-danger').addClass('text-primary').css('color', '');
            localStorage.removeItem('invoice_last_change');
        } else {
            var last_change = localStorage.getItem('invoice_last_change');
            if (last_change) {
                $('#total_container').show();
                $('#total_label').text('CAMBIO').removeClass('bg-primary').addClass('bg-danger');
                $('#total_footer').text(last_change);
                $('#total_footer').parent().removeClass('text-primary').addClass('text-danger').css('color', '');
            } else {
                $('#total_container').hide();
            }
        }
        this.saveLocal();
        invoice.validateChange();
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
            customer: customer,
            general_discount: this.detail.general_discount || 0.00
        };
        localStorage.setItem('invoice_data', JSON.stringify(data));
    },
    loadLocal: function () {
        var data = localStorage.getItem('invoice_data');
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
                if (parsedData.general_discount) {
                    input_general_discount.val(parsedData.general_discount).trigger('change');
                }
            } catch (e) {
                console.error("Error loading invoice data from localStorage", e);
            }
        }
    },
    clearLocal: function () {
        localStorage.removeItem('invoice_data');
    },
    openScaleModal: function (product) {
        scaleProduct = product;
        var modal = $('#modalScaleQuantity');
        var unitPrice = parseFloat(product.current_price || product.pvp || product.price || 0);
        product.current_price = unitPrice;
        var stock = typeof product.stock !== 'undefined' && product.stock !== null ? parseFloat(product.stock) : null;
        modal.find('#scaleProductName').text(product.name);
        modal.find('#scaleUnitPrice').text('Precio ' + unitPrice.toLocaleString('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }));
        if (stock !== null && !isNaN(stock)) {
            modal.find('#scaleProductStock').text('Stock: ' + stock.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 3
            })).show();
        } else {
            modal.find('#scaleProductStock').hide();
        }
        var input = modal.find('#scaleQuantity');
        var initialQty = product.quantity && product.quantity > 0 ? product.quantity : 0.01;
        input.val(initialQty);
        this.updateScaleImport();
        modal.modal('show');
    },
    updateScaleImport: function () {
        if (!scaleProduct) {
            $('#scaleImport').text('0.00');
            return;
        }
        var qty = parseFloat(String($('#scaleQuantity').val()).replace(',', '.'));
        if (isNaN(qty) || qty <= 0) {
            qty = 0;
        }
        var unitPrice = parseFloat(scaleProduct.current_price || scaleProduct.pvp || scaleProduct.price || 0);
        var amount = qty * unitPrice;
        $('#scaleImport').text(amount.toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0}));
    },
    connectScale: async function () {
        var status = $('#scaleStatus');

        if (scaleConfig && scaleConfig.enabled === false) {
            status.text('La balanza está deshabilitada en la configuración.');
            return;
        }
        if (!('serial' in navigator)) {
            status.text('Este navegador no soporta conexión directa con balanza.');
            return;
        }
        
        // Si el puerto ya está abierto (readable), solo aseguramos que el modal se muestre
        if (scalePort && scalePort.readable) {
            status.text('Balanza lista (Conexión persistente).');
            $('#modalScaleQuantity').modal('show');
            return;
        }

        try {
            status.text('Conectando...');
            
            // Lógica de reintento para puerto ocupado (Busy)
            var maxRetries = 5;
            var retryCount = 0;
            var connected = false;

            while (retryCount < maxRetries && !connected) {
                try {
                    // Si no tenemos instancia de puerto, buscamos o pedimos
                    if (!scalePort) {
                        var ports = await navigator.serial.getPorts();
                        if (ports.length > 0) {
                            scalePort = ports[0];
                        } else {
                            status.text('Solicitando permiso...');
                            scalePort = await navigator.serial.requestPort();
                        }
                    }

                    // Intentar cerrar antes de abrir por si acaso quedó en estado zombie
                    // Solo si no es readable (si es readable ya estaría conectado)
                    if (!scalePort.readable) {
                        // try { await scalePort.close(); } catch(e) {} // A veces ayuda, a veces empeora
                        await scalePort.open({baudRate: parseInt(scaleConfig.baud_rate || 9600)});
                    }
                    connected = true;
                } catch (err) {
                    console.warn(`Intento de conexión ${retryCount + 1} fallido:`, err);
                    
                    // Si falló, intentamos limpiar todo antes del siguiente intento
                    await invoice.cleanupScale(false); // false = no resetear scalePort variable aun
                    
                    if (err.name === 'NetworkError' || (err.message && err.message.includes('Failed to open'))) {
                        status.text(`Puerto ocupado. Reintentando (${retryCount + 1}/${maxRetries})...`);
                        await new Promise(resolve => setTimeout(resolve, 1500)); // Esperar 1.5s
                        retryCount++;
                        if (retryCount >= maxRetries) throw err;
                        // Forzamos a null para volver a buscarlo en getPorts
                        scalePort = null;
                    } else {
                        throw err; 
                    }
                }
            }
            
            status.text('Conexión establecida.');
            $('#modalScaleQuantity').modal('show');
            invoice.startReadingLoop();

        } catch (e) {
            console.error(e);
            if (e.name === 'NetworkError' || (e.message && e.message.includes('Failed to open'))) {
                 status.html('Error: Puerto bloqueado. <button class="btn btn-sm btn-warning" onclick="invoice.forceReconnectScale()">Forzar Reconexión</button>');
            } else {
                status.text('Error: ' + e.message);
            }
            scalePort = null;
        }
    },

    cleanupScale: async function(fullReset = true) {
        scaleReading = false;
        if (scaleReader) {
            try { await scaleReader.cancel(); } catch(e) {}
            if (scaleReader) { try { scaleReader.releaseLock(); } catch(e) {} }
            scaleReader = null;
        }
        
        // Intentar cerrar todos los puertos conocidos
        try {
            var ports = await navigator.serial.getPorts();
            for (var port of ports) {
                try { await port.close(); } catch(e) {}
            }
        } catch(e) {}

        if (fullReset) {
            if (scalePort) {
                try { await scalePort.close(); } catch(e) {}
                scalePort = null;
            }
        }
    },

    forceReconnectScale: async function() {
        var status = $('#scaleStatus');
        status.text('Reseteando hardware...');
        
        // 1. Limpieza profunda
        await this.cleanupScale(true);
        
        // 2. Esperar a que el SO libere el recurso
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // 3. Intentar conectar de nuevo
        try {
            status.text('Reconectando...');
            // Intentamos recuperar sin pedir permiso primero (getPorts)
            var ports = await navigator.serial.getPorts();
            if (ports.length > 0) {
                scalePort = ports[0];
            } else {
                scalePort = await navigator.serial.requestPort();
            }
            
            await scalePort.open({baudRate: parseInt(scaleConfig.baud_rate || 9600)});
            status.text('Conexión forzada exitosa.');
            // El usuario ya puede pesar, el modal sigue abierto
            this.startReadingLoop();
        } catch(e) {
            status.text('Error al forzar: ' + e.message);
            console.error(e);
            scalePort = null;
        }
    },

    startReadingLoop: async function() {
        if (!scalePort || !scalePort.readable) return;
        
        // Si ya está leyendo, no iniciamos otro loop
        if (scaleReading) return;

        scaleReading = true;
        var textDecoder = new TextDecoder();
        var status = $('#scaleStatus');
        
        try {
            scaleReader = scalePort.readable.getReader();
            var buffer = '';
            status.text('Balanza lista para pesar.');

            while (scaleReading) {
                var { value, done } = await scaleReader.read();
                if (done) break;
                
                if (value) {
                    buffer += textDecoder.decode(value, {stream: true});
                    var lines = buffer.split(/\r?\n/);
                    buffer = lines.pop(); 

                    for (var line of lines) {
                        var match = line.match(/(\d+([.,]\d+)?)/);
                        if (match) {
                            var weightStr = match[1].replace(',', '.');
                            var weight = parseFloat(weightStr);
                            if (!isNaN(weight) && weight > 0) {
                                var decimals = parseInt(scaleConfig.decimal_places || 3);
                                $('#scaleQuantity').val(weight.toFixed(decimals)).trigger('change');
                            }
                        }
                    }
                }
            }
        } catch (error) {
            // Ignorar errores de cancelación intencional
            if (error.name !== 'AbortError') {
                console.error("Error lectura:", error);
                status.text('Error de lectura: ' + error.message);
            }
            scaleReading = false;
        } finally {
            if (scaleReader) {
                try { scaleReader.releaseLock(); } catch(e) {}
                scaleReader = null;
            }
        }
    },

    stopReadingLoop: async function() {
        // Detener el loop y liberar el LOCK del reader
        // PERO MANTENER EL PUERTO ABIERTO
        scaleReading = false;
        if (scaleReader) {
            try { await scaleReader.cancel(); } catch(e) {}
            // El releaseLock se hace en el finally de startReadingLoop
        }
    },

    disconnectScale: async function () {
        // Cierre total solo al salir de la página
        scaleReading = false;
        if (scaleReader) {
            try { await scaleReader.cancel(); } catch(e) {}
            scaleReader = null;
        }
        if (scalePort) {
            try { await scalePort.close(); } catch(e) {}
            scalePort = null;
        }
    },
    validateChange: function () {
        var is_draft_invoice = $('input[name="is_draft_invoice"]').is(':checked');
        if (is_draft_invoice) {
            return {valid: true};
        }
        var cash = (function (v) {
            var s = String(v || '').replace(/,/g, '');
            var n = parseInt(s, 10);
            return isNaN(n) ? 0 : n;
        })(input_cash.val());
        var totalAmount = Math.round(invoice.detail.total_amount);

        if (isNaN(cash) || cash < 0) {
            input_change.val('0');
            return {valid: false, message: 'Ingrese un monto válido en efectivo'};
        }

        if (select_payment_type.val() === 'efectivo' && cash < totalAmount) {
            input_change.val('0');
            return {valid: false, message: 'El efectivo debe ser mayor o igual al total a pagar'};
        }

        var change = cash - totalAmount;
        var changeInt = Math.max(Math.round(change), 0);
        input_change.val(Number(changeInt || 0).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0}));
        return {valid: true};
    }
};

$(function () {
    select_customer = $('select[name="customer"]');
    select_payment_type = $('select[name="payment_type"]');
    select_payment_method = $('select[name="payment_method"]');
    input_search_product = $('input[name="search"]');
    input_date_joined = $('input[name="date_joined"]');
    input_end_credit = $('input[name="end_credit"]');
    input_cash = $('input[name="cash"]');
    input_change = $('input[name="change"]');
    input_general_discount = $('input[name="general_discount"]');
    input_transaction = $('.content-transaction > div.form-input');
    input_payment_cash = $('#payment_cash');
    input_payment_change = $('#payment_change');
    input_payment_total = $('#payment_total');

    input_general_discount.TouchSpin({
        min: 0,
        max: 100000000000,
        step: 1,
        decimals: 0,
        boostat: 5,
        maxboostedstep: 10,
        buttondown_class: 'btn btn-secondary',
        buttonup_class: 'btn btn-secondary'
    }).on('change touchspin.on.stopspin input', function () {
        invoice.totalCalculator();
    });

    input_payment_cash.TouchSpin({
        min: 0,
        max: 100000000000,
        step: 1,
        decimals: 0,
        boostat: 5,
        maxboostedstep: 10,
        prefix: '$'
    }).on('input keyup', function (e) {
        // Skip navigation keys
        if (e.type === 'keyup' && [37, 38, 39, 40, 13].indexOf(e.keyCode) > -1) {
            return;
        }
        var v = String($(this).val() || '').replace(/\D/g, '');
        if (v === '') {
            $(this).val('');
            input_cash.val('0').trigger('change');
            $(this).data('raw-val', '');
        } else {
            var n = parseInt(v, 10);
            var formatted = Number(n).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0});
            if ($(this).val() !== formatted) {
                $(this).val(formatted);
            }
            $(this).data('raw-val', v);
            input_cash.val(formatted).trigger('change');
        }
        setTimeout(function () {
            input_payment_change.val('$' + input_change.val());
        }, 10);
    }).on('focus', function () {
        $(this).select();
    }).on('blur', function () {
        // Use raw value if available to avoid TouchSpin parsing errors
        var raw = $(this).data('raw-val');
        var v = (raw !== undefined && raw !== null && raw !== '') ? String(raw) : String($(this).val() || '');
        v = v.replace(/\D/g, '');
        var n = parseInt(v || '0', 10);
        $(this).val(Number(n || 0).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0}));
        input_cash.val($(this).val()).trigger('change');
    }).on('touchspin.on.startspin', function () {
        var v = String($(this).val() || '').replace(/\D/g, '');
        $(this).val(v);
    }).on('touchspin.on.stopspin', function () {
        var v = String($(this).val() || '').replace(/\D/g, '');
        var n = parseInt(v || '0', 10);
        $(this).data('raw-val', v);
        $(this).val(Number(n || 0).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0}));
        input_cash.val($(this).val()).trigger('change');
    }).on('keydown', function (e) {
        if (e.key === 'Enter' || e.keyCode === 13) {
            e.preventDefault();
            $(this).trigger('change');
            $('#btnConfirmPayment').trigger('click');
        }
    });

    $('#btnSubmit').on('click', function () {
        if (invoice.detail.products.length === 0) {
            return message_error('Debe tener al menos un item en el detalle de la venta');
        }
        if (!select_customer.val()) {
            return message_error('Debe seleccionar un cliente');
        }

        var payment_type = select_payment_type.val();
        if (payment_type === 'efectivo') {
            // Set exact cash for quick checkout without modal only if not provided
            var v = String(input_cash.val() || '').replace(/,/g, '');
            var n = parseInt(v, 10);
            if (isNaN(n) || n === 0) {
                input_cash.val(Math.round(invoice.detail.total_amount)).trigger('change');
            }
        }
        fv.validate().then(function(status) {
            if (status === 'Valid') {
                // The core.form.valid event is triggered by the plugin
            }
        });
    });

    // Keydown for End key (Fin) to trigger payment modal
    $(document).on('keydown', function (e) {
        if (e.key === 'End' || e.keyCode === 35) {
            e.preventDefault();
            if (invoice.detail.products.length === 0) {
                return message_error('Debe tener al menos un item en el detalle de la venta');
            }
            if (!select_customer.val()) {
                return message_error('Debe seleccionar un cliente');
            }
            if (select_payment_type.val() === 'efectivo') {
                $('#myModalPayment').modal('show');
            } else {
                fv.validate().then(function(status) {
                    if (status === 'Valid') {
                        // The core.form.valid event is triggered by the plugin
                    }
                });
            }
        }
    });

    $('#myModalPayment').on('shown.bs.modal', function () {
        payment_confirmed = false;
        input_payment_total.val('$' + invoice.detail.total_amount.toLocaleString('en-US', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }));
        input_payment_cash.val('');
        input_payment_cash.data('raw-val', '');
        input_payment_change.val('');
        input_payment_cash.trigger("touchspin.updatesettings", {max: 100000000000});
        input_payment_cash.focus();
    }).on('hidden.bs.modal', function () {
        if (!payment_confirmed) {
            input_cash.val('0');
            input_change.val('0');
        }
    });

    $('#btnConfirmPayment').on('click', function () {
        var result = invoice.validateChange();
        if (!result.valid) {
            return message_error(result.message);
        }
        payment_confirmed = true;
        $('#myModalPayment').modal('hide');
        fv.validate().then(function(status) {
            if (status === 'Valid') {
                // The core.form.valid event is triggered by the plugin
            }
        });
    });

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
    });

    $('.btnAddCustomer').on('click', function () {
        var url = $(this).data('url');
        var popupWindow = open_centered_popup(url, 600, 900);
        var checkInterval = setInterval(function () {
            if (popupWindow.closed) {
                clearInterval(checkInterval);
                handle_dynamic_local_storage('customer', select_customer, null);
            }
        }, 500);
    });

    // Inicializar FormValidation aquí para asegurar que las variables estén listas
    // y eliminar el try-catch para ver errores
    fv = FormValidation.formValidation(document.getElementById('frmForm'), {
            locale: 'es_ES',
            localization: FormValidation.locales.es_ES,
            plugins: {
                trigger: new FormValidation.plugins.Trigger(),
                submitButton: new FormValidation.plugins.SubmitButton(),
                bootstrap: new FormValidation.plugins.Bootstrap(),
                // Configurar Excluded para permitir validación de campos ocultos si es necesario
                // Por defecto: ':disabled, :hidden, :not(:visible)'
                // Si queremos validar Select2 (oculto), debemos ajustar esto.
                // Sin embargo, la validación manual en core.form.valid maneja customer y products.
                excluded: new FormValidation.plugins.Excluded(), 
                icon: new FormValidation.plugins.Icon({
                    valid: 'fa fa-check',
                    invalid: 'fa fa-times',
                    validating: 'fa fa-refresh',
                }),
            },
            fields: {
                cash: {
                    row: '.form-input',
                    validators: {
                        callback: {
                            message: 'El efectivo no es válido',
                            callback: function (input) {
                                return invoice.validateChange();
                            }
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
        if (invoice.detail.products.length === 0) {
            return message_error('Debe tener al menos un item en el detalle de la venta');
        }
        if (!select_customer.val()) {
            return message_error('Debe seleccionar un cliente');
        }
        var href_url = $(fv.form).attr('data-url');
        var params = new FormData(fv.form);
        params.append('products', JSON.stringify(invoice.detail.products));
        var args = {
            'params': params,
            'success': function (request) {
                invoice.stopReadingLoop();
                invoice.clearLocal();
                $('#total_label').text('CAMBIO').removeClass('text-primary').addClass('text-danger');
                $('#total_value_span').removeClass('text-primary').addClass('text-danger');
                var change = $('input[name="change"]').val();
                if (!change || change === '') change = '0';
                localStorage.setItem('invoice_last_change', change);
                $('#total_footer').text(change);
                dialog_action({
                    'content': '¿Desea Imprimir el Comprobante?',
                    'success': function () {
                        // window.open(request.print_url, '_blank');
                        // location.reload();
                        var iframe = document.createElement('iframe');
                        iframe.style.position = 'fixed';
                        iframe.style.left = '-10000px';
                        iframe.style.top = '0px';
                        iframe.style.width = '0px';
                        iframe.style.height = '0px';
                        iframe.style.border = 'none';
                        iframe.src = request.print_url + '?format=html';
                        document.body.appendChild(iframe);
                        iframe.onload = function () {
                            setTimeout(function () {
                                try {
                                    iframe.contentWindow.focus();
                                    iframe.contentWindow.print();
                                } catch (e) {
                                    console.error('Error printing:', e);
                                } finally {
                                    invoice.cleanupScale(true).then(function() {
                                        location.reload();
                                    });
                                }
                            }, 500);
                        };
                    },
                    'cancel': function () {
                        invoice.cleanupScale(true).then(function() {
                            location.reload();
                        });
                    }
                });
            }
        };
        // submit_with_formdata(args);
        $.ajax({
            url: pathname,
            data: args.params,
            type: 'POST',
            dataType: 'json',
            headers: {
                'X-CSRFToken': csrftoken
            },
            processData: false,
            contentType: false,
            beforeSend: function () {
                loading({'text': '...'});
            },
            success: function (request) {
                if (!request.hasOwnProperty('error')) {
                    if (request.hasOwnProperty('resp') && request.resp === false) {
                        return message_error(request.msg);
                    }
                    if (args.hasOwnProperty('success')) {
                        args.success(request);
                    }
                    return false;
                }
                message_error(request.error);
            },
            error: function (jqXHR, textStatus, errorThrown) {
                message_error(errorThrown + ' ' + textStatus);
            },
            complete: function () {
                $.LoadingOverlay("hide");
            }
        });
    })
    .on('core.form.invalid', function () {
        message_error('El formulario tiene errores de validación. Por favor revise los campos.');
    });

    // Invoice

    input_date_joined.datetimepicker({
        useCurrent: false,
        format: 'YYYY-MM-DD',
        locale: 'es',
        keepOpen: false,
    });

    input_date_joined.on('change.datetimepicker', function (e) {
        if (fv && typeof fv.revalidateField === 'function') {
            fv.revalidateField('date_joined');
        }
        input_end_credit.datetimepicker('minDate', e.date);
        input_end_credit.datetimepicker('date', e.date);
    });

    input_end_credit.datetimepicker({
        useCurrent: false,
        format: 'YYYY-MM-DD',
        locale: 'es',
        keepOpen: false,
        minDate: new moment().format("YYYY-MM-DD")
    });

    input_end_credit.datetimepicker('date', input_end_credit.val());

    input_end_credit.on('change.datetimepicker', function (e) {
        if (fv && typeof fv.revalidateField === 'function') {
            fv.revalidateField('end_credit');
        }
    });

    input_general_discount.TouchSpin({
        min: 0.00,
        max: 1000000.00,
        step: 0.01,
        decimals: 2,
        boostat: 5,
        maxboostedstep: 10
    })
    .on('change touchspin.on.min touchspin.on.max', function () {
        invoice.totalCalculator();
    });

    input_cash
        .TouchSpin({
            min: 0,
            max: 100000000000,
            step: 1,
            decimals: 0,
            boostat: 5,
            maxboostedstep: 10
        })
        .off('change')
        .on('change touchspin.on.min touchspin.on.max', function () {
            if (fv && typeof fv.revalidateField === 'function') {
                fv.revalidateField('cash');
            } else {
                invoice.validateChange();
            }
        })
        .on('input', function() {
            // Calcular el cambio en tiempo real mientras se escribe
            invoice.validateChange();
        })
        .on('focus', function () {
            var v = String($(this).val() || '').replace(/,/g, '');
            $(this).val(v);
        })
        .on('blur', function () {
            var v = String($(this).val() || '').replace(/,/g, '');
            var n = parseInt(v || '0', 10);
            $(this).val(Number(n || 0).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0}));
            invoice.validateChange();
        })
        .on('touchspin.on.startspin', function () {
            var v = String($(this).val() || '').replace(/,/g, '');
            $(this).val(v);
        })
        .on('touchspin.on.stopspin', function () {
            var v = String($(this).val() || '').replace(/,/g, '');
            var n = parseInt(v || '0', 10);
            $(this).val(Number(n || 0).toLocaleString('en-US', {minimumFractionDigits: 0, maximumFractionDigits: 0}));
            invoice.validateChange();
        })
        .on('keydown', function (e) {
            if (e.key === 'Enter' || e.keyCode === 13) {
                e.preventDefault();
                $('#btnSubmit').trigger('click');
            }
        });

    select_payment_type.on('change', function () {
        var el = this;
        setTimeout(function () {
            try { el.blur(); } catch (e) {}
            if (document.activeElement === el) {
                document.activeElement.blur();
            }
        }, 0);
        var val = String($(this).val() || '').toLowerCase().trim();
        if (val === 'efectivo') {
            invoice.toggleInputVisibility([
                {'index': 0, 'enable': true},
                {'index': 1, 'enable': true},
                {'index': 2, 'enable': false}
            ]);
            invoice.togglePaymentVisibility('efectivo');
            if (fv && typeof fv.enableValidator === 'function') {
                fv.enableValidator('cash');
            }
            setTimeout(function () {
                if (input_cash.length) input_cash.focus();
            }, 10);
            invoice.validateChange();
        } else if (val === 'credito') {
            if (fv && typeof fv.disableValidator === 'function' && typeof fv.enableValidator === 'function') {
                fv.disableValidator('cash');
            }
            invoice.toggleInputVisibility([
                {'index': 0, 'enable': false},
                {'index': 1, 'enable': false},
                {'index': 2, 'enable': true}
            ]);
            invoice.togglePaymentVisibility('credito');
            setTimeout(function () {
                var wrapEndCredit = $('#end-credit-container');
                if (wrapEndCredit.is(':visible') && input_end_credit.length) {
                    input_end_credit.focus();
                }
            }, 10);
            invoice.validateChange();
        }
    });

    select_payment_type.on('select2:select', function (e) {
        var val = String($(this).val() || (e.params && e.params.data && e.params.data.id) || '').toLowerCase().trim();
        $(this).select2('close');
        if (val === 'efectivo') {
            invoice.toggleInputVisibility([
                {'index': 0, 'enable': true},
                {'index': 1, 'enable': true},
                {'index': 2, 'enable': false}
            ]);
            invoice.togglePaymentVisibility('efectivo');
            if (fv && typeof fv.enableValidator === 'function') {
                fv.enableValidator('cash');
            }
            $(this).trigger('change');
        } else if (val === 'credito') {
            if (fv && typeof fv.disableValidator === 'function' && typeof fv.enableValidator === 'function') {
                fv.disableValidator('cash');
            }
            invoice.toggleInputVisibility([
                {'index': 0, 'enable': false},
                {'index': 1, 'enable': false},
                {'index': 2, 'enable': true}
            ]);
            invoice.togglePaymentVisibility('credito');
            $(this).trigger('change');
        }
    });

    select_payment_type.on('select2:close', function () {
        var val = String($(this).val() || '').toLowerCase().trim();
        if (val === 'efectivo') {
            invoice.toggleInputVisibility([
                {'index': 0, 'enable': true},
                {'index': 1, 'enable': true},
                {'index': 2, 'enable': false}
            ]);
            invoice.togglePaymentVisibility('efectivo');
            if (fv && typeof fv.enableValidator === 'function') {
                fv.enableValidator('cash');
            }
        } else if (val === 'credito') {
            if (fv && typeof fv.disableValidator === 'function' && typeof fv.enableValidator === 'function') {
                fv.disableValidator('cash');
            }
            invoice.toggleInputVisibility([
                {'index': 0, 'enable': false},
                {'index': 1, 'enable': false},
                {'index': 2, 'enable': true}
            ]);
            invoice.togglePaymentVisibility('credito');
        }
    });

    setTimeout(function () {
        select_payment_type.trigger('change');
    }, 0);

    $('i[data-field="customer"]').hide();
    $('i[data-field="cash"]').hide();
    $('i[data-field="input_search_product"]').hide();

    // Product

    input_search_product.autocomplete({
        source: function (request, response) {
            $.ajax({
                url: pathname,
                data: {
                    'action': 'search_product',
                    'term': request.term,
                    'product_id': JSON.stringify(invoice.getProductId()),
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
            var item = ui.item;
            if (item.is_inventoried && item.stock <= 0) {
                return message_error('El stock de este producto no es suficiente');
            }
            if (item.uses_scale) {
                item.quantity = 0.01;
                invoice.openScaleModal(item);
                $(this).val('');
            } else {
                item.quantity = 1;
                invoice.addProduct(item);
                $(this).val('').focus();
            }
        }
    });

    $('.btnClearProducts').on('click', function () {
        input_search_product.val('').focus();
    });

    $(window).on('resize', function () {
        if (tblProducts) {
            setTimeout(function() {
                tblProducts.columns.adjust();
            }, 100);
        }
    });

    $('#tblProducts tbody')
        .off()
        .on('change input', 'input[name="quantity"]', function (event) {
            var tr = tblProducts.cell($(this).closest('td, li')).index();
            var product = invoice.detail.products[tr.row];
            var rawVal = String($(this).val()).replace(',', '.');
            var qty = parseFloat(rawVal);
            
            if (event.type === 'change') {
                if (isNaN(qty) || qty <= 0) {
                    qty = product.uses_scale ? 0.001 : 1;
                }
                if (product.is_inventoried) {
                    var maxQty = Math.max(product.stock, 0);
                    if (qty > maxQty && maxQty > 0) {
                        qty = maxQty;
                        message_error('No hay stock suficiente para este producto');
                    }
                }
                $(this).val(qty);
            } else {
                if (isNaN(qty)) qty = 0;
            }
            
            product.quantity = qty;
            invoice.totalCalculator();
            $('td:last', tblProducts.row(tr.row).node()).html(product.total_amount.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }));
            var rowNode = tblProducts.row(tr.row).node();
            var discountInput = $('input[name="discount"]', rowNode);
            discountInput.closest('.bootstrap-touchspin').find('.bootstrap-touchspin-postfix').children().html(invoice.detail.products[tr.row].total_discount.toFixed(0));
        })
        .on('change input', 'input[name="current_price"]', function (event) {
            var tr = tblProducts.cell($(this).closest('td, li')).index();
            var rawVal = String($(this).val()).replace(',', '.');
            var price = parseFloat(rawVal);
            
            if (event.type === 'change') {
                if (isNaN(price)) price = 0;
                $(this).val(price);
            } else {
                if (isNaN(price)) price = 0;
            }
            
            invoice.detail.products[tr.row].current_price = price;
            invoice.totalCalculator();
            $('td:last', tblProducts.row(tr.row).node()).html(invoice.detail.products[tr.row].total_amount.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }));
            var rowNode = tblProducts.row(tr.row).node();
            var discountInput = $('input[name="discount"]', rowNode);
            discountInput.closest('.bootstrap-touchspin').find('.bootstrap-touchspin-postfix').children().html(invoice.detail.products[tr.row].total_discount.toFixed(0));
        })
        .on('change input', 'input[name="discount"]', function (event) {
            var tr = tblProducts.cell($(this).closest('td, li')).index();
            var rawVal = String($(this).val()).replace(',', '.');
            var disc = parseFloat(rawVal);
            
            if (event.type === 'change') {
                if (isNaN(disc)) disc = 0;
                $(this).val(disc);
            } else {
                if (isNaN(disc)) disc = 0;
            }

            invoice.detail.products[tr.row].discount = disc;
            invoice.totalCalculator();
            var parent = $(this).closest('.bootstrap-touchspin');
            parent.find('.bootstrap-touchspin-postfix').children().html(invoice.detail.products[tr.row].total_discount.toFixed(0));
            $('td:last', tblProducts.row(tr.row).node()).html(invoice.detail.products[tr.row].total_amount.toLocaleString('en-US', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }));
        })
        .on('click', 'a[rel="remove"]', function () {
            var tr = tblProducts.cell($(this).closest('td, li')).index();
            invoice.detail.products.splice(tr.row, 1);
            tblProducts.row(tr.row).remove().draw();
            invoice.totalCalculator();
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
                    'term': '',
                    'product_id': '[]',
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
            var tr = $(this).parents('tr');
            var row = tblSearchProducts.row(tr).data();
            if (row.is_inventoried && row.stock <= 0) {
                return message_error('El stock de este producto no es suficiente');
            }
            if (row.uses_scale) {
                row.quantity = 0.01;
                invoice.openScaleModal(row);
            } else {
                row.quantity = 1;
                invoice.addProduct(row);
            }
            tblSearchProducts.row(tr).remove().draw();
            $('#myModalSearchProducts').modal('hide');
        });

    $('.btnRemoveAllProducts').on('click', function () {
        if (invoice.detail.products.length === 0) return false;
        dialog_action({
            'content': '¿Estas seguro de eliminar todos los items de tu detalle?',
            'success': function () {
                invoice.detail.products = [];
                invoice.listProducts();
            },
            'cancel': function () {

            }
        });
    });

    // Barcode

    input_search_product.on('keypress', function (e) {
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
                        if (request.uses_scale) {
                            request.quantity = 0.01;
                            invoice.openScaleModal(request);
                            input_search_product.val('');
                        } else {
                            request.quantity = 1;
                            invoice.addProduct(request);
                            input_search_product.val('').focus();
                        }
                    } else {
                        message_error('El producto no fue encontrado');
                    }
                }
            });
        }
    });

    // Initialize customer selection
    select_customer.on('change', function () {
        invoice.saveLocal();
    });

    invoice.loadLocal();

    setTimeout(function () {
        if (!select_customer.val()) {
            select_customer.select2('focus');
        } else {
            input_search_product.focus();
        }
    }, 500);

    var scaleQuantityInput = $('#scaleQuantity');
    if (scaleQuantityInput.length) {
        var decimals = parseInt(scaleConfig.decimal_places || 3);
        var step = Math.pow(10, -decimals);
        scaleQuantityInput.TouchSpin({
            min: step,
            max: 100000000000,
            step: step,
            decimals: decimals,
            boostat: 5,
            maxboostedstep: 10
        }).on('keypress', function (e) {
            if (e.which === 13) {
                e.preventDefault();
                $('#btnScaleAccept').trigger('click');
                return false;
            }
            if (e.which === 44) {
                e.preventDefault();
                var start = this.selectionStart;
                var end = this.selectionEnd;
                var val = $(this).val();
                $(this).val(val.substring(0, start) + '.' + val.substring(end));
                this.selectionStart = this.selectionEnd = start + 1;
                return false;
            }
            return validate_text_box({'event': e, 'type': 'decimals'});
        }).on('blur', function () {
            var v = $(this).val();
            if (v.indexOf(',') !== -1) {
                v = v.replace(/,/g, '.');
            }
            $(this).val(parseFloat(v || 0));
        }).on('change input', function () {
            invoice.updateScaleImport();
        });

        $('#modalScaleQuantity').on('shown.bs.modal', function () {
            setTimeout(function () {
                scaleQuantityInput.focus().select();
            }, 200);
            
            // Si no tenemos puerto, intentamos conectar (esto abrirá popup si no hay permiso)
            if (!scalePort) {
                invoice.connectScale();
            } else if (!scalePort.readable) {
                // Si tenemos puerto pero cerrado, intentamos abrir
                // Reutilizamos connectScale para lógica de reintento
                invoice.connectScale();
            } else {
                // Puerto abierto, iniciamos lectura
                invoice.startReadingLoop();
            }
        }).on('hidden.bs.modal', function () {
            // Detener lectura (liberar lock) pero NO cerrar puerto
            invoice.stopReadingLoop();
        });

        $('#btnScaleAccept').on('click', function () {
            // invoice.disconnectScale(); // YA NO DESCONECTAMOS
            if (!scaleProduct) {
                $('#modalScaleQuantity').modal('hide');
                return;
            }
            var qty = parseFloat(String(scaleQuantityInput.val()).replace(',', '.'));
            if (isNaN(qty) || qty <= 0) {
                return message_error('Ingrese una cantidad válida');
            }
            if (scaleProduct.is_inventoried) {
                var maxQty = Math.max(scaleProduct.stock, 0);
                if (maxQty <= 0) {
                    return message_error('El stock de este producto no es suficiente');
                }
                if (qty > maxQty) {
                    qty = maxQty;
                    message_error('No hay stock suficiente para este producto');
                }
            }
            scaleProduct.quantity = qty;
            invoice.addProduct(scaleProduct);
            $('#modalScaleQuantity').modal('hide');
            scaleProduct = null;
            input_search_product.val('').focus();
        });

        $('#btnScaleCancel').on('click', function () {
            // invoice.disconnectScale(); // YA NO DESCONECTAMOS
            scaleProduct = null;
            $('#modalScaleQuantity').modal('hide');
            input_search_product.val('').focus();
        });

        // Asegurar desconexión al salir de la página
        // Usamos pagehide además de beforeunload para mayor compatibilidad
        $(window).on('beforeunload pagehide', function () {
            // Intentamos cerrar de forma "fire-and-forget" pero ordenada
            invoice.cleanupScale(true);
        });
        
        // El backup de hide.bs.modal ya NO debe desconectar
        // $('#modalScaleQuantity').on('hide.bs.modal', function () { });
    }
});
