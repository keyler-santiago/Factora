var input_date_range;
var report = {
    list: function () {
        var params = {
            'action': 'search',
            'start_date': input_date_range.data('daterangepicker').startDate.format('YYYY-MM-DD'),
            'end_date': input_date_range.data('daterangepicker').endDate.format('YYYY-MM-DD'),
            'employee': $('select[name="employee"]').val(),
        };
        tblReport = $('#tblReport').DataTable({
            destroy: true,
            autoWidth: false,
            ajax: {
                url: pathname,
                type: 'POST',
                headers: {
                    'X-CSRFToken': csrftoken
                },
                data: params,
                dataSrc: ''
            },
            order: [[0, 'asc']],
            paging: false,
            ordering: true,
            searching: false,
            dom: 'Bfrtip',
            buttons: [
                {
                    extend: 'excelHtml5',
                    text: 'Descargar Excel <i class="fas fa-file-excel"></i>',
                    titleAttr: 'Excel',
                    className: 'btn btn-success btn-xs btn-flat'
                },
                {
                    extend: 'pdfHtml5',
                    text: 'Descargar Pdf <i class="fas fa-file-pdf"></i>',
                    titleAttr: 'PDF',
                    className: 'btn btn-danger btn-xs btn-flat',
                    download: 'open',
                    orientation: 'landscape',
                    pageSize: 'LEGAL',
                }
            ],
            columns: [
                {data: "number"},
                {data: "customer"},
                {data: "date_joined"},
                {data: "payment_type"},
                {data: "subtotal"},
                {data: "total_discount"},
                {data: "total_tax"},
                {data: "total_amount"},
            ],
            columnDefs: [
                {
                    targets: [-1, -2, -3, -4],
                    class: 'text-center',
                    render: function (data, type, row) {
                        return '$' + parseFloat(data).toFixed(2);
                    }
                },
                {
                    targets: [1, 2],
                    class: 'text-center'
                }
            ],
            initComplete: function (settings, json) {
                $(this).wrap('<div class="dataTables_scroll"><div/>');
                report.graph();
            }
        });
    },
    graph: function () {
        var params = {
            'action': 'search_graph',
            'start_date': input_date_range.data('daterangepicker').startDate.format('YYYY-MM-DD'),
            'end_date': input_date_range.data('daterangepicker').endDate.format('YYYY-MM-DD'),
            'employee': $('select[name="employee"]').val(),
        };
        execute_ajax_request({
            'params': params,
            'success': function (request) {
                Highcharts.chart('container', {
                    chart: {
                        type: 'column',
                        height: 200
                    },
                    title: {
                        text: 'Reporte de Ventas'
                    },
                    xAxis: {
                        type: 'category'
                    },
                    yAxis: {
                        title: {
                            text: 'Valores ($)'
                        }
                    },
                    legend: {
                        enabled: false
                    },
                    plotOptions: {
                        series: {
                            borderWidth: 0,
                            dataLabels: {
                                enabled: true,
                                inside: false,
                                format: '${point.y:.0f}',
                                crop: false,
                                overflow: 'none'
                            }
                        }
                    },
                    tooltip: {
                        headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                        pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>${point.y:.2f}</b><br/>'
                    },
                    series: [request.graph_sales]
                });

                Highcharts.chart('container_credit_sales', {
                    chart: {
                        type: 'column',
                        height: 200
                    },
                    title: {
                        text: 'Ventas a Crédito'
                    },
                    xAxis: {
                        type: 'category'
                    },
                    yAxis: {
                        title: {
                            text: 'Valores ($)'
                        }
                    },
                    legend: {
                        enabled: false
                    },
                    plotOptions: {
                        series: {
                            borderWidth: 0,
                            dataLabels: {
                                enabled: true,
                                inside: false,
                                format: '${point.y:.0f}',
                                crop: false,
                                overflow: 'none'
                            }
                        }
                    },
                    tooltip: {
                        headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                        pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>${point.y:.2f}</b><br/>'
                    },
                    series: [request.graph_credit_sales]
                });

                Highcharts.chart('container_expenses', {
                    chart: {
                        type: 'column',
                        height: 200
                    },
                    title: {
                        text: 'Reporte de Gastos'
                    },
                    xAxis: {
                        type: 'category'
                    },
                    yAxis: {
                        title: {
                            text: 'Valores ($)'
                        }
                    },
                    legend: {
                        enabled: false
                    },
                    plotOptions: {
                        series: {
                            borderWidth: 0,
                            dataLabels: {
                                enabled: true,
                                inside: false,
                                format: '${point.y:.0f}',
                                crop: false,
                                overflow: 'none'
                            }
                        }
                    },
                    tooltip: {
                        headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                        pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>${point.y:.2f}</b><br/>'
                    },
                    series: [request.graph_expenses]
                });

                Highcharts.chart('container_payments', {
                    chart: {
                        type: 'column',
                        height: 200
                    },
                    title: {
                        text: 'Reporte de Abonos'
                    },
                    xAxis: {
                        type: 'category'
                    },
                    yAxis: {
                        title: {
                            text: 'Valores ($)'
                        }
                    },
                    legend: {
                        enabled: false
                    },
                    plotOptions: {
                        series: {
                            borderWidth: 0,
                            dataLabels: {
                                enabled: true,
                                inside: false,
                                format: '${point.y:.0f}',
                                crop: false,
                                overflow: 'none'
                            }
                        }
                    },
                    tooltip: {
                        headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                        pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>${point.y:.2f}</b><br/>'
                    },
                    series: [request.graph_payments]
                });

                Highcharts.chart('container_returns', {
                    chart: {
                        type: 'column',
                        height: 200
                    },
                    title: {
                        text: 'Reporte de Devoluciones'
                    },
                    xAxis: {
                        type: 'category'
                    },
                    yAxis: {
                        title: {
                            text: 'Valores ($)'
                        }
                    },
                    legend: {
                        enabled: false
                    },
                    plotOptions: {
                        series: {
                            borderWidth: 0,
                            dataLabels: {
                                enabled: true,
                                inside: false,
                                format: '${point.y:.0f}',
                                crop: false,
                                overflow: 'none'
                            }
                        }
                    },
                    tooltip: {
                        headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                        pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>${point.y:.2f}</b><br/>'
                    },
                    series: [request.graph_returns]
                });

                Highcharts.chart('container_movements_in', {
                    chart: {
                        type: 'column',
                        height: 200
                    },
                    title: {
                        text: 'Entradas'
                    },
                    xAxis: {
                        type: 'category'
                    },
                    yAxis: {
                        title: {
                            text: 'Valores ($)'
                        }
                    },
                    legend: {
                        enabled: false
                    },
                    plotOptions: {
                        series: {
                            borderWidth: 0,
                            dataLabels: {
                                enabled: true,
                                inside: false,
                                format: '${point.y:.0f}',
                                crop: false,
                                overflow: 'none'
                            }
                        }
                    },
                    tooltip: {
                        headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                        pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>${point.y:.2f}</b><br/>'
                    },
                    series: [request.graph_movements_in]
                });

                Highcharts.chart('container_movements_out', {
                    chart: {
                        type: 'column',
                        height: 200
                    },
                    title: {
                        text: 'Salidas'
                    },
                    xAxis: {
                        type: 'category'
                    },
                    yAxis: {
                        title: {
                            text: 'Valores ($)'
                        }
                    },
                    legend: {
                        enabled: false
                    },
                    plotOptions: {
                        series: {
                            borderWidth: 0,
                            dataLabels: {
                                enabled: true,
                                inside: false,
                                format: '${point.y:.0f}',
                                crop: false,
                                overflow: 'none'
                            }
                        }
                    },
                    tooltip: {
                        headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                        pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>${point.y:.2f}</b><br/>'
                    },
                    series: [request.graph_movements_out]
                });

                Highcharts.chart('container_discounts', {
                    chart: {
                        type: 'column',
                        height: 200
                    },
                    title: {
                        text: 'Descuentos'
                    },
                    xAxis: {
                        type: 'category'
                    },
                    yAxis: {
                        title: {
                            text: 'Valores ($)'
                        }
                    },
                    legend: {
                        enabled: false
                    },
                    plotOptions: {
                        series: {
                            borderWidth: 0,
                            dataLabels: {
                                enabled: true,
                                inside: false,
                                format: '${point.y:.0f}',
                                crop: false,
                                overflow: 'none'
                            }
                        }
                    },
                    tooltip: {
                        headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                        pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>${point.y:.2f}</b><br/>'
                    },
                    series: [request.graph_discounts]
                });

                Highcharts.chart('container_cash', {
                    chart: {
                        type: 'column',
                        height: 200
                    },
                    title: {
                        text: 'Efectivo en Caja'
                    },
                    xAxis: {
                        type: 'category'
                    },
                    yAxis: {
                        title: {
                            text: 'Valores ($)'
                        }
                    },
                    legend: {
                        enabled: false
                    },
                    plotOptions: {
                        series: {
                            borderWidth: 0,
                            dataLabels: {
                                enabled: true,
                                inside: false,
                                format: '${point.y:.0f}',
                                crop: false,
                                overflow: 'none'
                            }
                        }
                    },
                    tooltip: {
                        headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                        pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>${point.y:.2f}</b><br/>'
                    },
                    series: [request.graph_cash]
                });

                Highcharts.chart('container_profit', {
                    chart: {
                        type: 'column',
                        height: 200
                    },
                    title: {
                        text: 'Utilidad'
                    },
                    xAxis: {
                        type: 'category'
                    },
                    yAxis: {
                        title: {
                            text: 'Valores ($)'
                        }
                    },
                    legend: {
                        enabled: false
                    },
                    plotOptions: {
                        series: {
                            borderWidth: 0,
                            dataLabels: {
                                enabled: true,
                                inside: false,
                                format: '${point.y:.0f}',
                                crop: false,
                                overflow: 'none'
                            }
                        }
                    },
                    tooltip: {
                        headerFormat: '<span style="font-size:11px">{series.name}</span><br>',
                        pointFormat: '<span style="color:{point.color}">{point.name}</span>: <b>${point.y:.2f}</b><br/>'
                    },
                    series: [request.graph_profit]
                });
            }
        });
    }
};

$(function () {
    $('.select2').select2({
        theme: 'bootstrap4',
        language: 'es'
    });

    input_date_range = $('input[name="date_range"]');

    input_date_range
        .daterangepicker({
                language: 'auto',
                startDate: new Date(),
                endDate: new Date(),
                locale: {
                    format: 'YYYY-MM-DD',
                },
                autoApply: true,
            }
        )
        .on('apply.daterangepicker', function (ev, picker) {
            report.list();
        });

    $('.btnSearch').on('click', function () {
        report.list();
    });

    $('select[name="employee"]').on('change', function () {
        report.list();
    });

    // Initial load
    report.list();
});
