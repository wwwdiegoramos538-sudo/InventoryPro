//verfiica la sesin abierta
if (localStorage.getItem('sesionActiva') !== 'true') {
    window.location.href = "login.html";
}

document.addEventListener('DOMContentLoaded', () => {
    const ventas = JSON.parse(localStorage.getItem('ventas')) || [];
    document.getElementById('fechaReporte').innerText = "Generado el: " + new Date().toLocaleString();

    //procesadno los datos parla grafuca
    const resumen = {};
    ventas.forEach(v => {
        resumen[v.producto] = (resumen[v.producto] || 0) + v.cantidad;
    });

    const ctx = document.getElementById('graficaReporte').getContext('2d');
    const miGrafica = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(resumen),
            datasets: [{
                label: 'Unidades Vendidas',
                data: Object.values(resumen),
                backgroundColor: 'rgba(52, 152, 219, 0.7)',
                borderColor: 'rgba(41, 128, 185, 1)',
                borderWidth: 1
            }]
        },
        options: {
            animation: false //se desactiva animacion para que le pdf tome los datos de inmedaito
        }
    });

    //descargar pdf
    document.getElementById('btnPDF').addEventListener('click', () => {
        const { jsPDF } = window.jspdf;
        const areaReporte = document.getElementById('areaReporte');

        //html2canvas toma una captura del elemento HTML
        html2canvas(areaReporte, { scale: 2 }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF('p', 'mm', 'a4');
            
            const imgProps = pdf.getImageProperties(imgData);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

            pdf.addImage(imgData, 'PNG', 0, 10, pdfWidth, pdfHeight);
            pdf.save("Reporte_Ventas.pdf");
        });
    });
});