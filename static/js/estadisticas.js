// static/Js/estadisticas.js

// Espera a que el DOM esté completamente cargado y Highcharts esté disponible
document.addEventListener('DOMContentLoaded', () => {

    // --- Gráfico 1: Líneas - Avisos por Día ---
    fetch('/api/stats/avisos_por_dia')
        .then(response => {
            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            // 'data' viene como [[timestamp1, cantidad1], [timestamp2, cantidad2], ...]
            Highcharts.chart('grafico-lineas-dias', {
                chart: {
                    type: 'line'
                },
                title: {
                    text: 'Cantidad de Avisos de Adopción por Día'
                },
                xAxis: {
                    type: 'datetime', // El eje X es de tipo fecha/hora
                    title: {
                        text: 'Fecha'
                    }
                },
                yAxis: {
                    title: {
                        text: 'Número de Avisos'
                    },
                    min: 0 // Asegura que el eje Y empiece en 0
                },
                tooltip: {
                    headerFormat: '<span style="font-size:10px">{point.key:%Y-%m-%d}</span><table>',
                    pointFormat: '<tr><td style="color:{series.color};padding:0">{series.name}: </td>' +
                                 '<td style="padding:0"><b>{point.y}</b></td></tr>',
                    footerFormat: '</table>',
                    shared: true,
                    useHTML: true
                },
                plotOptions: {
                    line: {
                        marker: {
                            enabled: true
                        }
                    }
                },
                series: [{
                    name: 'Avisos',
                    data: data // Los datos de la API ya están en el formato correcto [timestamp, valor]
                }]
            });
        })
        .catch(error => {
            console.error('Error al cargar datos para gráfico de líneas:', error);
            document.getElementById('grafico-lineas-dias').innerHTML = `<p style="color:red;">Error al cargar datos: ${error.message}</p>`;
        });

    // --- Gráfico 2: Torta - Avisos por Tipo ---
    fetch('/api/stats/avisos_por_tipo')
        .then(response => {
            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }
             return response.json();
        })
        .then(data => {
            // 'data' viene como [{name: 'Gato', y: 60}, {name: 'Perro', y: 40}]
            Highcharts.chart('grafico-torta-tipos', {
                chart: {
                    type: 'pie'
                },
                title: {
                    text: 'Distribución de Avisos por Tipo de Mascota'
                },
                tooltip: {
                    pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b> ({point.y})'
                },
                plotOptions: {
                    pie: {
                        allowPointSelect: true,
                        cursor: 'pointer',
                        dataLabels: {
                            enabled: true,
                            format: '<b>{point.name}</b>: {point.percentage:.1f} %'
                        }
                    }
                },
                series: [{
                    name: 'Tipos',
                    colorByPoint: true,
                    data: data // Los datos de la API ya están en el formato correcto
                }]
            });
        })
        .catch(error => {
            console.error('Error al cargar datos para gráfico de torta:', error);
            document.getElementById('grafico-torta-tipos').innerHTML = `<p style="color:red;">Error al cargar datos: ${error.message}</p>`;
        });

    // --- Gráfico 3: Barras - Gatos vs. Perros por Mes ---
    fetch('/api/stats/avisos_por_mes')
        .then(response => {
            if (!response.ok) {
                throw new Error(`Error ${response.status}: ${response.statusText}`);
            }
            return response.json();
        })
        .then(data => {
            // 'data' viene como { meses: ['2025-08', '2025-09'], gatos: [10, 12], perros: [8, 15] }
            Highcharts.chart('grafico-barras-meses', {
                chart: {
                    type: 'column' // 'column' para barras verticales
                },
                title: {
                    text: 'Avisos por Mes: Gatos vs. Perros'
                },
                xAxis: {
                    categories: data.meses, // Las etiquetas del eje X son los meses
                    crosshair: true
                },
                yAxis: {
                    min: 0,
                    title: {
                        text: 'Cantidad de Avisos'
                    }
                },
                tooltip: {
                    headerFormat: '<span style="font-size:10px">{point.key}</span><table>',
                    pointFormat: '<tr><td style="color:{series.color};padding:0">{series.name}: </td>' +
                                 '<td style="padding:0"><b>{point.y}</b></td></tr>',
                    footerFormat: '</table>',
                    shared: true,
                    useHTML: true
                },
                plotOptions: {
                    column: {
                        pointPadding: 0.2,
                        borderWidth: 0
                    }
                },
                series: [{
                    name: 'Gatos',
                    data: data.gatos // Los datos para la serie de gatos
                }, {
                    name: 'Perros',
                    data: data.perros // Los datos para la serie de perros
                }]
            });
        })
        .catch(error => {
            console.error('Error al cargar datos para gráfico de barras:', error);
            document.getElementById('grafico-barras-meses').innerHTML = `<p style="color:red;">Error al cargar datos: ${error.message}</p>`;
        });

}); 