import AuthService from './AuthService.js';

const BASE_URL = 'http://localhost:8080/api';

class CompraService {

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
            error.status = response.status;
            throw error;
        }
        return data;
    }

    static async resumen(eventoId, asientoIds) {
        const response = await fetch(`${BASE_URL}/compras/resumen`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ eventoId, asientoIds })
        });
        return this.handleResponse(response, 'Error al calcular el resumen de la compra');
    }

    static async crear(eventoId, asientoIds) {
        const response = await fetch(`${BASE_URL}/compras`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ eventoId, asientoIds })
        });
        return this.handleResponse(response, 'Error al crear la compra');
    }

    static async obtener(id) {
        const response = await fetch(`${BASE_URL}/compras/${encodeURIComponent(id)}`, {
            headers: this.getHeaders()
        });
        return this.handleResponse(response, 'Error al obtener la compra');
    }

    static async pagar(id, simularError = false) {
        const response = await fetch(`${BASE_URL}/compras/${encodeURIComponent(id)}/pago`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify({ simularError })
        });
        return this.handleResponse(response, 'Error al procesar el pago');
    }
}

export default CompraService;
