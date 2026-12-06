import AuthService from '../services/AuthService.js';
import CompraService from '../services/CompraService.js';
import { pagoTemplate } from '../templates.js';

const DEMORA_PAGO_MS = 4000;

const contenedor = document.getElementById('pago-container');
const errorPago = document.getElementById('error-pago');
const logoutBtn = document.getElementById('logout-btn');

function mostrarError(mensaje) {
    errorPago.textContent = mensaje;
    errorPago.classList.remove('oculto');
}

function mostrar(compra) {
    document.title = {
        PENDIENTE: 'Pago pendiente - EventYunks',
        APROBADO: 'Pago aprobado - EventYunks',
        RECHAZADO: 'Error en el pago - EventYunks'
    }[compra.estadoPago];
    contenedor.innerHTML = pagoTemplate(compra);

}

async function procesar(id, simularError) {
    try {
        mostrar(await CompraService.pagar(id, simularError));
    } catch (error) {
        if (error.status === 409) {
            try {
                mostrar(await CompraService.obtener(id));
                return;
            } catch (errorConsulta) {
                mostrarError(errorConsulta.message);
                return;
            }
        }
        mostrarError(error.message);
    }
}

document.addEventListener('DOMContentLoaded', async () => {

    if (!AuthService.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    logoutBtn.addEventListener('click', () => {
        AuthService.logout();
        window.location.href = 'index.html';
    });

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    const simularError = params.get('simularError') === 'true';

    if (!id) {
        window.location.href = 'catalogo.html';
        return;
    }

    try {
        const compra = await CompraService.obtener(id);
        mostrar(compra);

        if (compra.estadoPago === 'PENDIENTE') {
            setTimeout(() => procesar(id, simularError), DEMORA_PAGO_MS);
        }
    } catch (error) {
        contenedor.innerHTML = '<a class="boton secundario" href="catalogo.html">Volver al catálogo</a>';
        mostrarError(error.message);
    }
});