import AuthService from './AuthService.js';

const BASE_URL = 'http://localhost:8080/api';

class EventoService {

    static getHeaders() {
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${AuthService.getToken()}`
        };
    }

    static async handleResponse(response, defaultMessage) {
        const data = await response.json();
        if (!response.ok) {
            if (response.status === 401) {
                AuthService.logout();
                throw new Error('Tu sesión expiró, vuelve a iniciar sesión');
            }
            throw new Error(data.error ||Object.values(data).join(', ') ||defaultMessage);
        }
        return data;
    }

    /**
     * Método que obtiene todos los eventos publicados según parámetros
     * @param {*} busqueda el nombre del evento
     * @param {*} categoria la categoría del evento
     * @param {*} precioMax el rango de precio máximo del evento
     * @param {*} fechaDesde la fecha desde la cual se filtrarán los eventos
     * @returns un mensaje de error si algo falla al obtener los eventos
     */
    static async getAll(busqueda = '', categoria = '', precioMax = '', fechaDesde = '') {
        //Clase que permite leer, crear y modificar los parámetros de una URL, en este caso, serían los parámetros
        //De búsqueda de eventos
        const params = new URLSearchParams();

        if (busqueda) {
            params.append('busqueda', busqueda);
        }

        if (categoria) {
            params.append('categoria', categoria);
        }

        if (precioMax) {
            params.append('precioMax', precioMax);
        }

        if (fechaDesde) {
            params.append('fechaDesde', fechaDesde);
        }

        const query = params.toString();
        const url = `${BASE_URL}/eventos${query ? '?' + query : ''}`;

        const response = await fetch(url, {
            headers: this.getHeaders()
        });

        return this.handleResponse(
            response,
            'Error al obtener los eventos'
        );
    }

    static async getCategorias() {
        const response = await fetch(`${BASE_URL}/eventos/categorias`, {
            headers: this.getHeaders()
        });

        return this.handleResponse(
            response,
            'Error al obtener las categorías'
        );
    }
}

export default EventoService;