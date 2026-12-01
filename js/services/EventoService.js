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
                window.location.href = 'index.html';
            }
            const error = new Error(data.error || Object.values(data).join(', ') || defaultMessage);
            error.status = response.status; // las pantallas lo usan para detectar el 409
            throw error;
        }
        return data;
    }

    static async getAll(busqueda = "", categoria = "", precioMax = "", fechaDesde = "") {
        const params = new URLSearchParams();
        if (busqueda) params.append("busqueda", busqueda);
        if (categoria) params.append("categoria", categoria);
        if (precioMax) params.append("precioMax", precioMax);
        if (fechaDesde) params.append("fechaDesde", fechaDesde);

        const query = params.toString();
        const response = await fetch(`${BASE_URL}/eventos${query ? "?" + query : ""}`, {
            headers: this.getHeaders()
        });
        return this.handleResponse(response, "Error al obtener los eventos");
    }

    static async getCategorias() {
        const response = await fetch(`${BASE_URL}/eventos/categorias`, {
            headers: this.getHeaders()
        });
        return this.handleResponse(response, "Error al obtener las categorías");
    }

    static async getById(id) {
        const response = await fetch(`${BASE_URL}/eventos/${encodeURIComponent(id)}`, {
            headers: this.getHeaders()
        });
        return this.handleResponse(response, "Error al obtener el evento");
    }
}

export default EventoService;
