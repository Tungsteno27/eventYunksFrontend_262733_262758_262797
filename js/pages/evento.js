import AuthService from '../services/AuthService.js';
import EventoService from '../services/EventoService.js';
import { eventoDetalleTemplate, seleccionTexto } from '../templates.js';

const MAX_ASIENTOS = 6; // límite de UX por compra

const contenedor = document.getElementById('evento-container');
const errorEvento = document.getElementById('error-evento');
const logoutBtn = document.getElementById('logout-btn');

let evento = null;

document.addEventListener('DOMContentLoaded', async () => {

    if (!AuthService.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    logoutBtn.addEventListener('click', () => {
        AuthService.logout();
        window.location.href = 'index.html';
    });

    const id = new URLSearchParams(window.location.search).get('id');
    if (!id) {
        window.location.href = 'catalogo.html';
        return;
    }

    try {
        evento = await EventoService.getById(id);
        contenedor.innerHTML = eventoDetalleTemplate(evento);

        document.getElementById('croquis').addEventListener('change', onCambioAsiento);
        document.getElementById('continuar').addEventListener('click', continuar);
    } catch (error) {
        contenedor.innerHTML = '';
        errorEvento.textContent = error.message;
        errorEvento.classList.remove('oculto');
    }
});

function seleccionados() {
    return [...document.querySelectorAll('#croquis input:checked')];
}

function onCambioAsiento(e) {
    const marcados = seleccionados();

    if (marcados.length > MAX_ASIENTOS) {
        e.target.checked = false;
        errorEvento.textContent = `Máximo ${MAX_ASIENTOS} asientos por compra.`;
        errorEvento.classList.remove('oculto');
        return;
    }
    errorEvento.classList.add('oculto');

    const total = marcados.reduce((suma, input) => suma + Number(input.dataset.precio), 0);

    document.getElementById('seleccion-texto').textContent = seleccionTexto(marcados.length, total);
    document.getElementById('continuar').disabled = marcados.length === 0;
}

function continuar() {
    const asientoIds = seleccionados().map(input => Number(input.value));
    // Se guarda solo mientras dura la pestaña y ps el resumen lo vuelve a validar con la API
    sessionStorage.setItem('seleccion', JSON.stringify({ eventoId: evento.id, asientoIds }));
    window.location.href = 'resumen-compra.html';
}
