import AuthService from '../services/AuthService.js';
import EventoService from '../services/EventoService.js';
import { eventoCardTemplate } from '../templates.js';

const eventosContainer = document.getElementById('eventos-container');

const logoutBtn = document.getElementById('logout-btn');
const errorCatalogo = document.getElementById('error-catalogo');

const buscar = document.getElementById('buscar');
const precio = document.getElementById('precio');
const categoria = document.getElementById('categoria');
const fecha = document.getElementById('fecha');

//Esto sirve para que que una petición pasada no sobreescriba una petición nueva
let ultimaPeticion = 0;

document.addEventListener('DOMContentLoaded', () => {

    if (!AuthService.isAuthenticated()) {
        window.location.href = 'index.html';
        return;
    }

    setupEventListeners();
    loadCategorias();
    loadEventos();
});


function setupEventListeners() {

    logoutBtn.addEventListener('click', () => {
        AuthService.logout();
        window.location.href = 'index.html';
    });

    let temporizador;
    //tieme un timeout para que no se ejecuten 8237948237 consultas a la hora de escribir letra por letra el
    //evento a buscar
    buscar.addEventListener('input', () => {
        clearTimeout(temporizador);

        temporizador = setTimeout(() => {
            loadEventos();
        }, 300);
    });

    precio.addEventListener('change', loadEventos);
    categoria.addEventListener('change', loadEventos);
    fecha.addEventListener('change', loadEventos);
}

async function loadCategorias() {
    try {
        const categorias = await EventoService.getCategorias();

        categorias.forEach(nombre => {
            const option = document.createElement('option');

            option.value = nombre;
            option.textContent = nombre;

            categoria.appendChild(option);
        });

    } catch (error) {
        handleError(error);
    }
}

async function loadEventos() {
    const peticionActual = ++ultimaPeticion;

    eventosContainer.innerHTML = '<p>Cargando eventos...</p>';
    errorCatalogo.classList.add('oculto');

    const textoBusqueda = buscar.value.trim();
    const categoriaSeleccionada = categoria.value;
    const precioSeleccionado = precio.value;
    const fechaSeleccionada = fecha.value;

    try {
        const eventos = await EventoService.getAll(textoBusqueda,categoriaSeleccionada,precioSeleccionado,fechaSeleccionada);
        if (peticionActual !== ultimaPeticion) {
            return;
        }
        eventosContainer.innerHTML = '';

        if (eventos.length === 0) {
            eventosContainer.innerHTML ='<p>No se encontraron eventos.</p>';
            return;
        }

        eventos.forEach(evento => {
            const tarjeta = document.createElement('div');
            tarjeta.innerHTML = eventoCardTemplate(evento);
            eventosContainer.appendChild(tarjeta.firstElementChild);
        });

    } catch (error) {
        if (peticionActual !== ultimaPeticion) {
            return;
        }
        eventosContainer.innerHTML = '';
        handleError(error);
    }
}


function handleError(error) {
    errorCatalogo.textContent = error.message;
    errorCatalogo.classList.remove('oculto');

    if (!AuthService.isAuthenticated()) {
        window.location.href = 'index.html';
    }
}