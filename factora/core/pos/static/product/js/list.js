var tblProducts;
var product = {
    list: function () {
        tblProducts = $('#data').DataTable({
            autoWidth: false,
            destroy: true,
            deferRender: true,
            lengthMenu: [
                [5, 10, 25, 50, 100, -1],
                [5, 10, 25, 50, 100, "Todos"]
            ],
            ajax: {
                url: pathname,
                type: 'POST',
                headers: {
                    'X-CSRFToken': csrftoken
                },
                data: {
                    'action': 'search'
                },
                dataSrc: ""
            },
            columns: [
                {data: "id"},
                {data: "name"},
                {data: "code"},
                {data: "category.name"},
                {data: "is_inventoried"},
                {data: "image"},
                {data: "barcode"},
                {data: "price"},
                {data: "pvp"},
                {data: "price_promotion"},
                {data: "stock"},
                {data: "id"},
            ],
            columnDefs: [
                {
                    targets: [-8],
                    class: 'text-center',
                    render: function (data, type, row) {
                        if (row.is_inventoried) {
                            return 'Si';
                        }
                        return 'No';
                    }
                },
                {
                    targets: [-7],
                    class: 'text-center',
                    render: function (data, type, row) {
                        return '<a rel="image" class="btn btn-secondary btn-xs btn-flat"><i class="fas fa-file-image"></i></a>';
                    }
                },
                {
                    targets: [-6],
                    class: 'text-center',
                    render: function (data, type, row) {
                        return '<a rel="barcode" class="btn btn-success btn-xs btn-flat"><i class="fas fa-barcode"></i></a>';
                    }
                },
                {
                    targets: [-4, -5, -3],
                    class: 'text-center',
                    render: function (data, type, row) {
                        return '$' + data.toFixed(0);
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
                        var buttons = '<a href="' + pathname + 'update/' + row.id + '/" title="Editar" class="btn btn-warning btn-xs btn-flat"><i class="fas fa-edit"></i></a> ';
                        buttons += '<a href="' + pathname + 'delete/' + row.id + '/" title="Eliminar" class="btn btn-danger btn-xs btn-flat"><i class="fas fa-trash"></i></a> ';
                        buttons += '<a rel="clone" title="Clonar" class="btn btn-info btn-xs btn-flat"><i class="fas fa-copy"></i></a>';
                        return buttons;
                    }
                },
            ],
            rowCallback: function (row, data, index) {

            },
            initComplete: function (settings, json) {
                $(this).wrap('<div class="dataTables_scroll"><div/>');
            },
            drawCallback: function (settings) {
                 
            }
        });
    }
};

$(function () {
    product.list();

    $('#data').addClass('table-sm');

    $('#data tbody')
        .off()
        .on('click', 'a[rel="image"]', function () {
            var tr = tblProducts.cell($(this).closest('td, li')).index();
            var data = tblProducts.row(tr.row).data();
            load_image({'url': data.image});
        })
        .on('click', 'a[rel="barcode"]', function () {
            var tr = tblProducts.cell($(this).closest('td, li')).index();
            var data = tblProducts.row(tr.row).data();
            load_image({'url': data.barcode});
        })
        .on('click', 'a[rel="clone"]', function () {
            var tr = tblProducts.cell($(this).closest('td, li')).index();
            var data = tblProducts.row(tr.row).data();
            var params = new FormData();
            params.append('action', 'clone_product');
            params.append('id', data.id);
            submit_with_formdata({
                'title': 'Notificación',
                'content': '¿Estas seguro de clonar el siguiente producto?',
                'pathname': pathname,
                'params': params,
                'success': function (request) {
                    alert_sweetalert({
                        'type': 'success',
                        'title': 'Notificación',
                        'message': 'Producto clonado exitosamente',
                        'timer': 2000,
                        'callback': function () {
                            if (request.hasOwnProperty('id')) {
                                location.href = pathname + 'update/' + request.id + '/';
                            } else {
                                var debugInfo = JSON.stringify(request);
                                message_error('Error: No se recibió el ID del producto clonado. Respuesta del servidor: ' + debugInfo);
                            }
                        }
                    });
                }
            });
        });
})