const form = document.getElementById('formProducto');
const listaContainer = document.getElementById('listaContainer');

//cargar productos desde el wervidor
async function cargarProductos() {
    try {
        const res = await fetch('http://localhost:3000/api/productos');
        const productos = await res.json();
        
        listaContainer.innerHTML = "";
        productos.forEach(p => {
            const div = document.createElement('div');
            div.className = "producto-item";
            div.innerHTML = `
                <div>
                    <strong>${p.nombre}</strong> (${p.categoria}) <br>
                    <small>Cod: ${p.codigo} | Stock: ${p.stock_actual} | Precio: $${p.precio_venta}</small>
                </div>
                <button onclick="eliminarProducto(${p.id})" style="width:auto; background:red; padding:5px;">X</button>
            `;
            listaContainer.appendChild(div);
        });
    } catch (error) {
        console.error("Error al cargar productos:", error);
    }
}

//guardar producto (post)
form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const data = {
        codigo: document.getElementById('codigo').value,
        nombre: document.getElementById('nombre').value,
        categoria: document.getElementById('categoria').value,
        stock_actual: parseInt(document.getElementById('stock_actual').value),
        stock_minimo: parseInt(document.getElementById('stock_minimo').value),
        precio_compra: parseFloat(document.getElementById('precio_compra').value),
        precio_venta: parseFloat(document.getElementById('precio_venta').value)
    };

    try {
        const res = await fetch('http://localhost:3000/api/productos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await res.json();
        if (result.success) {
            alert("Producto guardado con éxito");
            form.reset();
            cargarProductos();
        }
    } catch (error) {
        alert("Error al conectar");
    }
});

//eliminar producto de bd
async function eliminarProducto(id) {
    if (confirm("¿Eliminar este producto?")) {
        await fetch(`http://localhost:3000/api/productos/${id}`, { method: 'DELETE' });
        cargarProductos();
    }
}

//iniciar
document.addEventListener('DOMContentLoaded', cargarProductos);