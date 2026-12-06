import AuthService from '../services/AuthService.js';
import TicketService from '../services/TicketService.js';
import { perfilTemplate, ticketTemplate, historialTemplate, accesoTemplate } from '../templates.js';

//Esta URL es muy importante, tiene que ser la url del dispositivo.
const URL_VALIDACION = 'http://192.168.0.141:6767/organizador/tickets/validar';


const perfilContainer = document.getElementById('perfil-container');
const activosContainer = document.getElementById('activos-container');
const historialContainer = document.getElementById('historial-container');
const accesoContainer = document.getElementById('acceso-container');
const vistaTickets = document.getElementById('vista-tickets');
const errorTickets = document.getElementById('error-tickets');
const logoutBtn = document.getElementById('logout-btn');

const tabActivos = document.getElementById('tab-activos');
const tabHistorial = document.getElementById('tab-historial');
const panelActivos = document.getElementById('panel-activos');
const panelHistorial = document.getElementById('panel-historial');

let ticketsActivos = [];

document.addEventListener('DOMContentLoaded', async () => {

    if (!AuthService.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    logoutBtn.addEventListener('click', () => {
        AuthService.logout();
        window.location.href = 'index.html';
    });

    configurarTabs();
    activosContainer.addEventListener('click', onClickActivos);
    accesoContainer.addEventListener('click', onClickAcceso);

    // 3 consultas independientes osea si una falla, las otras se muestran igual
    await Promise.allSettled([cargarPerfil(), cargarActivos(), cargarHistorial()]);
});

function mostrarError(mensaje) {
    errorTickets.textContent = mensaje;
    errorTickets.classList.remove('oculto');
}

function configurarTabs() {
    tabActivos.addEventListener('click', () => seleccionarTab('activos'));
    tabHistorial.addEventListener('click', () => seleccionarTab('historial'));

    [tabActivos, tabHistorial].forEach(tab => {
        tab.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                const destino = tab === tabActivos ? 'historial' : 'activos';
                seleccionarTab(destino);
                (destino === 'activos' ? tabActivos : tabHistorial).focus();
            }
        });
    });

    if (window.location.hash === '#historial') {
        seleccionarTab('historial');
    }
}

function seleccionarTab(nombre) {
    const enActivos = nombre === 'activos';

    tabActivos.classList.toggle('activa', enActivos);
    tabHistorial.classList.toggle('activa', !enActivos);
    tabActivos.setAttribute('aria-selected', String(enActivos));
    tabHistorial.setAttribute('aria-selected', String(!enActivos));
    tabActivos.tabIndex = enActivos ? 0 : -1;
    tabHistorial.tabIndex = enActivos ? -1 : 0;

    panelActivos.classList.toggle('oculto', !enActivos);
    panelHistorial.classList.toggle('oculto', enActivos);
}

async function cargarPerfil() {
    try {
        const perfil = await TicketService.perfil();
        perfilContainer.innerHTML = perfilTemplate(perfil);
    } catch (error) {
        mostrarError(error.message);
    }
}

async function cargarActivos() {
    try {
        ticketsActivos = await TicketService.activos();

        if (ticketsActivos.length === 0) {
            activosContainer.innerHTML = '<p>aun no tienes tickets activos <a class="vip" href="catalogo.html">Explora el catálogo</a>.</p>';
            return;
        }
        activosContainer.innerHTML = ticketsActivos.map(ticketTemplate).join('');
        generarCodigosQr(activosContainer);
    } catch (error) {
        activosContainer.innerHTML = '';
        mostrarError(error.message);
    }
}

async function cargarHistorial() {
    try {
        const historial = await TicketService.historial();

        if (historial.length === 0) {
            historialContainer.innerHTML = '<p>todavia no tienes compras registradas</p>';
            return;
        }
        historialContainer.innerHTML = historialTemplate(historial);
    } catch (error) {
        historialContainer.innerHTML = '';
        mostrarError(error.message);
    }
}
//Función que genera los códigos qr a partir del atributo qr de cada ticket
function generarCodigosQr(contenedor) {

    const codigos = contenedor.querySelectorAll('.qr-real');

    codigos.forEach(elemento => {

        const codigo = elemento.dataset.qr;
        //Se le asigna como parámetro a la ruta
        const url = `${URL_VALIDACION}?codigo=${encodeURIComponent(codigo)}`;

        elemento.innerHTML = '';

        new QRCode(elemento, {
            text: url,
            width: 200,
            height: 200,
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.M
        });
    });
}
function onClickActivos(e) {
    const boton = e.target.closest('[data-presentar]');
    if (!boton) {
        return;
    }
    const ticket = ticketsActivos.find(item => item.codigo === boton.dataset.presentar);
    if (ticket) {
        abrirAcceso(ticket);
    }
}

function faseInicial(ticket) {
    if (ticket.estado === 'USADO') {
        return 'rechazado';
    }
    if (ticket.estado === 'CANCELADO') {
        return 'bloqueado';
    }
    return 'listo';
}

function abrirAcceso(ticket) {
    renderAcceso(ticket, faseInicial(ticket));
    vistaTickets.classList.add('oculto');
    accesoContainer.classList.remove('oculto');
    window.scrollTo({ top: 0 });
}

function renderAcceso(ticket, fase) {
    accesoContainer.dataset.codigo = ticket.codigo;
    accesoContainer.innerHTML = accesoTemplate(ticket, fase);
    generarCodigosQr(accesoContainer);
}

function onClickAcceso(e) {
    const boton = e.target.closest('[data-accion]');
    if (!boton) {
        return;
    }

    if (boton.dataset.accion === 'volver') {
        accesoContainer.classList.add('oculto');
        accesoContainer.innerHTML = '';
        vistaTickets.classList.remove('oculto');
        // carga las tarjetas e historial con el nuevo estado del ticket
        cargarActivos();
        cargarHistorial();
        window.scrollTo({ top: 0 });
    }
}