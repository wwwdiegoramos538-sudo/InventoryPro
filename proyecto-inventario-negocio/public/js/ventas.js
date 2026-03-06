const selectProducto = document.getElementById('selectProducto');
const formVenta = document.getElementById('formVenta');
const listaVentas = document.getElementById('listaVentas');

//se cargan los productos en el SELECT para que el usuario pueda elegirlos
function cargarSelect() {
    const inventario = JSON.parse(localStorage.getItem('inventario')) || [];
    selectProducto.innerHTML = '<option value="">Seleccione...</option>';
    
    inventario.forEach(p => {
        if(p.stock > 0) { //solo mostrar si hay stock
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = `${p.nombre} (Stock: ${p.stock})`;
            selectProducto.appendChild(option);
        }
    });
}

//se procesa la venta
formVenta.addEventListener('submit', (e) => {
    e.preventDefault();

    const idSel = parseInt(selectProducto.value);
    const cantSel = parseInt(document.getElementById('cantidadVenta').value);

    let inventario = JSON.parse(localStorage.getItem('inventario')) || [];
    let ventas = JSON.parse(localStorage.getItem('ventas')) || [];

    //se busca el producto en el inventario
    const index = inventario.findIndex(p => p.id === idSel);

    if (index !== -1) {
        if (inventario[index].stock >= cantSel) {
            //restar del stock
            inventario[index].stock -= cantSel;

            //guardar la venta para la estadística
            const nuevaVenta = {
                id: Date.now(),
                producto: inventario[index].nombre,
                cantidad: cantSel,
                total: inventario[index].precio * cantSel,
                fecha: new Date().toLocaleDateString()
            };
            ventas.push(nuevaVenta);

            //qctualizar LocalStorage
            localStorage.setItem('inventario', JSON.stringify(inventario));
            localStorage.setItem('ventas', JSON.stringify(ventas));

            alert("Venta registrada!");
            formVenta.reset();
            cargarSelect(); //recargar el select con el nuevo stock
            mostrarVentas();
        } else {
            alert("No hay suficiente stock disponible.");
        }
    }
});

function mostrarVentas() {  
    const ventas = JSON.parse(localStorage.getItem('ventas')) || [];
    listaVentas.innerHTML = ventas.map(v => 
        `<li>${v.fecha} - ${v.producto}: ${v.cantidad} unidades (Total: $${v.total})</li>`
    ).join('');
}

cargarSelect();
mostrarVentas();

//verificar si hay sesión activa
if (localStorage.getItem('sesionActiva') !== 'true') {
    //si no está logueado, lo mandamos de patitas al login
    window.location.href = "login.html";
}