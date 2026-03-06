//verificacion de que esta logueado
if (localStorage.getItem('sesionActiva') !== 'true') {
    window.location.href = "login.html";
}

document.addEventListener('DOMContentLoaded', () => {
    const ventas = JSON.parse(localStorage.getItem('ventas')) || [];

    if (ventas.length === 0) {
        alert("Aún no hay ventas para mostrar estadísticas.");
        return;
    }

    //TOPS DE PRODUCTOS AS Y MENOS VENDIDOS PARA GRAFICAS DE LA ESTADISTICA OZIOZI


    //calculando el top general
    const totalGlobal = ventas.reduce((acc, v) => acc + v.cantidad, 0);

    //agrupar prodcutos para hacer el top
    const agrupado = {};
    ventas.forEach(v => {
        agrupado[v.producto] = (agrupado[v.producto] || 0) + v.cantidad;
    });

    //se convierte en array y se ordena del amyor al menor
    let productosOrdenados = Object.keys(agrupado).map(nombre => ({
        nombre: nombre,
        total: agrupado[nombre]
    })).sort((a, b) => b.total - a.total);

    //obtener top 2 y bottom 2
    const top2 = productosOrdenados.slice(0, 2);
    const bottom2 = [...productosOrdenados].reverse().slice(0, 2);


    //grafica 1 del total de ventas en general
    new Chart(document.getElementById('graficaTotal'), {
        type: 'bar',
        data: {
            labels: ['Unidades Totales'],
            datasets: [{
                label: 'Ventas acumuladas',
                data: [totalGlobal],
                backgroundColor: '#00aced',
                borderWidth: 2,
                borderColor: '#000'
            }]
        },
        options: { scales: { y: { beginAtZero: true } }, plugins: { legend: { display: false } } }
    });

    //grafica 2 del Top 2 
    new Chart(document.getElementById('graficaTop2'), {
        type: 'pie',
        data: {
            labels: top2.map(p => p.nombre),
            datasets: [{
                data: top2.map(p => p.total),
                backgroundColor: ['#2ecc71', '#3498db']
            }]
        }
    });

    //gráfica 3
    new Chart(document.getElementById('graficaBottom2'), {
        type: 'doughnut',
        data: {
            labels: bottom2.map(p => p.nombre),
            datasets: [{
                data: bottom2.map(p => p.total),
                backgroundColor: ['#e67e22', '#ff4d4d']
            }]
        },
        options: { plugins: { legend: { position: 'bottom' } } }
    });
    
});

//para barra de busqueda mi Gerson BB
const inputBusqueda = document.getElementById('search');
const panelResultados = document.getElementById('panelResultados');

inputBusqueda.addEventListener('input', () => {
    const termino = inputBusqueda.value.toLowerCase();
    const ventas = JSON.parse(localStorage.getItem('ventas')) || [];
    
    //limpiar el panel flotante
    panelResultados.innerHTML = "";

    if (termino === "") {
        panelResultados.style.display = "none";
        return;
    }

    //para filtrar ventas que coincidan con el nombre del producto
    const coincidencias = ventas.filter(v => v.producto.toLowerCase().includes(termino));

    if (coincidencias.length > 0) {
        panelResultados.style.display = "block";
        
        coincidencias.forEach(v => {
            const item = document.createElement('div');
            item.style.padding = "10px";
            item.style.borderBottom = "1px solid #eee";
            item.style.fontSize = "13px";
            item.style.textAlign = "left";
            
            //estructura de la información en el panel
            item.innerHTML = `
                <div style="font-weight: bold; color: #00aced;">${v.producto}</div>
                <div style="color: #555;">Cantidad: ${v.cantidad} unidades</div>
                <div style="font-size: 11px; color: #999;">📅 ${v.fecha}</div>
            `;
            panelResultados.appendChild(item);
        });
    } else {
        //si no hay coincidencias:
        panelResultados.style.display = "block";
        panelResultados.innerHTML = `<div style="padding: 10px; color: #999;">No hay ventas registradas.</div>`;
    }
});

//cerrar el panel si el usuario hace clic fuera de la barra de búsqueda
document.addEventListener('click', (e) => {
    if (!inputBusqueda.contains(e.target) && !panelResultados.contains(e.target)) {
        panelResultados.style.display = "none";
    }
});