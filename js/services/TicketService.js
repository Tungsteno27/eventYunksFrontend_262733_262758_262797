import AuthService from './AuthService.js';

const BASE_URL = 'http://localhost:8080/api';

class TicketService {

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

    static async activos() {
        const response = await fetch(`${BASE_URL}/tickets/activos`, { headers: this.getHeaders() });
        return this.handleResponse(response, "Error al obtener los tickets");
    }

    static async historial() {
        const response = await fetch(`${BASE_URL}/tickets/historial`, { headers: this.getHeaders() });
        return this.handleResponse(response, "Error al obtener el historial");
    }

    static async perfil() {
        const response = await fetch(`${BASE_URL}/asistentes/me`, { headers: this.getHeaders() });
        return this.handleResponse(response, "Error al obtener el perfil");
    }
}

export default TicketService;
