document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const datos = {
        usuario: document.getElementById('userInput').value,
        password: document.getElementById('passInput').value,
        rol: document.getElementById('rolInput').value
    };

    try {
        const respuesta = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const resultado = await respuesta.json();

        if (resultado.success) {
            // PERMITIR EL INGRESO: Redirigir a la página de inicio/dashboard
            window.location.href = '/pages/principal.html'; 
        } else {
            alert('Acceso denegado: Revisa tus credenciales.');
        }
    } catch (error) {
        console.error('Error al conectar:', error);
    }
});