import AuthService from '../services/AuthService.js';
import EventoService from '../services/EventoService.js';
import {
    eventoDetalleTemplate,
    boletosSeleccionadosTemplate,
    organizadorEventosTemplate,
    formatoPrecio
} from '../templates.js';

const MAX_ASIENTOS = 6;// limite de UX por compra

const contenedor = document.getElementById('evento-container');
const errorEvento = document.getElementById('error-evento');
const logoutBtn = document.getElementById('logout-btn');

let evento = null;
let eventosOrganizadorCargados = false;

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
        document.title = `${evento.nombre} - EventYunks`;
        contenedor.innerHTML = eventoDetalleTemplate(evento);
        conectarEventos();
    } catch (error) {
        contenedor.innerHTML = '<a class="boton secundario" href="catalogo.html">Volver al catálogo</a>';
        mostrarError(error.message);
    }
});

function mostrarError(mensaje) {
    errorEvento.textContent = mensaje;
    errorEvento.classList.remove('oculto');
}

function limpiarError() {
    errorEvento.classList.add('oculto');
}

// los elementos de venta no existen cuando el evento esta cancelado o finalizado
function conectarEventos() {
    const croquis = document.getElementById('croquis');

    document.getElementById('ir-asientos')?.addEventListener('click', () => mostrarVista('asientos'));
    document.getElementById('regresar-asientos')?.addEventListener('click', () => mostrarVista('detalle'));
    document.getElementById('cancelar-seleccion')?.addEventListener('click', cancelarSeleccion);
    document.getElementById('continuar')?.addEventListener('click', continuar);
    croquis?.addEventListener('change', onCambioAsiento);

    conectarOrganizador();
}

function mostrarVista(vista) {
    limpiarError();
    document.getElementById('vista-detalle').classList.toggle('oculto', vista !== 'detalle');
    document.getElementById('vista-asientos')?.classList.toggle('oculto', vista !== 'asientos');
    window.scrollTo({ top: 0 });
}

function seleccionados() {
    return [...document.querySelectorAll('#croquis input:checked')];
}

function cancelarSeleccion() {
    seleccionados().forEach(input => { input.checked = false; });
    actualizarSeleccion();
    mostrarVista('detalle');
}

function onCambioAsiento(e) {
    if (seleccionados().length > MAX_ASIENTOS) {
        e.target.checked = false;
        mostrarError(`Máximo ${MAX_ASIENTOS} asientos por compra.`);
        return;
    }
    limpiarError();
    actualizarSeleccion();
}

function actualizarSeleccion() {
    const marcados = seleccionados();
    const boletos = marcados.map(input => ({
        zona: input.dataset.zona,
        fila: input.dataset.fila,
        numero: input.dataset.numero,
        precio: Number(input.dataset.precio)
    }));
    const total = boletos.reduce((suma, boleto) => suma + boleto.precio, 0);

    document.getElementById('seleccion-titulo').textContent = `Boletos seleccionados (${boletos.length})`;
    document.getElementById('seleccion-lista').innerHTML = boletosSeleccionadosTemplate(boletos);
    document.getElementById('seleccion-texto').textContent = `Total · ${boletos.length} ${boletos.length === 1 ? 'boleto' : 'boletos'}`;
    document.getElementById('seleccion-total').textContent = formatoPrecio(total);

    const boton = document.getElementById('continuar');
    boton.textContent = `Comprar boletos · ${formatoPrecio(total)}`;
    boton.disabled = boletos.length === 0;
}

function continuar() {
    const asientoIds = seleccionados().map(input => Number(input.value));
    if (asientoIds.length === 0) {
        return;
    }
    // Se guarda solo mientras dura la pestaña y ps el resumen lo vuelve a validar con la API
    sessionStorage.setItem('seleccion', JSON.stringify({ eventoId: evento.id, asientoIds }));
    window.location.href = 'resumen-compra.html';
}

function conectarOrganizador() {
    const abrir = document.getElementById('abrir-organizador');
    const dialogo = document.getElementById('organizador-dialog');
    if (!abrir || !dialogo) {
        return;
    }

    abrir.addEventListener('click', () => {
        if (typeof dialogo.showModal === 'function') {
            dialogo.showModal();
        } else {
            dialogo.setAttribute('open', '');
        }
        cargarEventosOrganizador();
    });

    dialogo.querySelectorAll('[data-cerrar-dialog]').forEach(boton => {
        boton.addEventListener('click', () => cerrarDialogo(dialogo));
    });

    // clic en el fondo oscuro cierra el modal
    dialogo.addEventListener('click', (e) => {
        if (e.target === dialogo) {
            cerrarDialogo(dialogo);
        }
    });
}

function cerrarDialogo(dialogo) {
    if (typeof dialogo.close === 'function') {
        dialogo.close();
    } else {
        dialogo.removeAttribute('open');
    }
}

async function cargarEventosOrganizador() {
    if (eventosOrganizadorCargados) {
        return;
    }
    const lista = document.getElementById('organizador-eventos');
    const nombreOrganizador = typeof evento.organizador === 'object' ? evento.organizador?.nombre : evento.organizador;

    // si el catalogo falla, al menos se muestra el evento actual
    const actual = [{
        id: evento.id,
        nombre: evento.nombre,
        fecha: evento.fecha,
        estado: evento.estado,
        etiqueta: evento.etiqueta
    }];

    try {
        const todos = await EventoService.getAll();
        const propios = (Array.isArray(todos) ? todos : []).filter(item => {
            const organizador = typeof item.organizador === 'object' ? item.organizador?.nombre : item.organizador;
            return organizador === nombreOrganizador;
        });
        lista.innerHTML = organizadorEventosTemplate(propios.length ? propios : actual, evento.id);
    } catch (error) {
        lista.innerHTML = organizadorEventosTemplate(actual, evento.id);
    }
    eventosOrganizadorCargados = true;
}
