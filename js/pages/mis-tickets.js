import AuthService from '../services/AuthService.js';
import TicketService from '../services/TicketService.js';
import { perfilTemplate, ticketTemplate, historialTemplate } from '../templates.js';

const perfilContainer = document.getElementById('perfil-container');
const activosContainer = document.getElementById('activos-container');
const historialContainer = document.getElementById('historial-container');
const errorTickets = document.getElementById('error-tickets');
const logoutBtn = document.getElementById('logout-btn');

document.addEventListener('DOMContentLoaded', () => {

    if (!AuthService.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    logoutBtn.addEventListener('click', () => {
        AuthService.logout();
        window.location.href = 'index.html';
    });

    // 3 consultas independientes osea si una falla, las otras se muestran igual
    cargarPerfil();
    cargarActivos();
    cargarHistorial();
});

function mostrarError(mensaje) {
    errorTickets.textContent = mensaje;
    errorTickets.classList.remove('oculto');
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
        const tickets = await TicketService.activos();

        if (tickets.length === 0) {
            activosContainer.innerHTML = '<p>Aún no tienes tickets activos. <a href="catalogo.html">Explora el catálogo</a>.</p>';
            return;
        }
        activosContainer.innerHTML = tickets.map(ticketTemplate).join('');
    } catch (error) {
        activosContainer.innerHTML = '';
        mostrarError(error.message);
    }
}

async function cargarHistorial() {
    try {
        const historial = await TicketService.historial();

        if (historial.length === 0) {
            historialContainer.innerHTML = '<p>Todavía no tienes compras registradas.</p>';
            return;
        }
        historialContainer.innerHTML = historialTemplate(historial);
    } catch (error) {
        historialContainer.innerHTML = '';
        mostrarError(error.message);
    }
}
