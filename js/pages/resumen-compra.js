import AuthService from '../services/AuthService.js';
import CompraService from '../services/CompraService.js';
import { resumenTemplate } from '../templates.js';

const contenedor = document.getElementById('resumen-container');
const errorResumen = document.getElementById('error-resumen');
const logoutBtn = document.getElementById('logout-btn');

let seleccion = null;

document.addEventListener('DOMContentLoaded', async () => {

    if (!AuthService.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    logoutBtn.addEventListener('click', () => {
        AuthService.logout();
        window.location.href = 'index.html';
    });

    seleccion = JSON.parse(sessionStorage.getItem('seleccion') || 'null');
    if (!seleccion || !seleccion.asientoIds || seleccion.asientoIds.length === 0) {
        window.location.href = 'catalogo.html';
        return;
    }

    document.getElementById('volver').href = `evento.html?id=${seleccion.eventoId}`;

    try {
        const resumen = await CompraService.resumen(seleccion.eventoId, seleccion.asientoIds);
        contenedor.innerHTML = resumenTemplate(resumen);
        document.getElementById('confirmar').addEventListener('click', confirmar);
    } catch (error) {
        contenedor.innerHTML = `<a class="boton secundario" href="evento.html?id=${seleccion.eventoId}">Elegir otros asientos</a>`;
        errorResumen.textContent = error.message;
        errorResumen.classList.remove('oculto');
    }
});

async function confirmar(e) {
    const boton = e.currentTarget;
    boton.disabled = true; // evita crear dos compras con doble clic
    errorResumen.classList.add('oculto');

    try {
        const compra = await CompraService.crear(seleccion.eventoId, seleccion.asientoIds);
        sessionStorage.removeItem('seleccion');
        window.location.href = `pago.html?id=${compra.id}`;
    } catch (error) {
        // 409 = un tolano mas tomo un asiento mientras decidias
        errorResumen.textContent = error.status === 409
            ? `${error.message} Vuelve a elegir tus asientos.`
            : error.message;
        errorResumen.classList.remove('oculto');
        boton.disabled = false;
    }
}
