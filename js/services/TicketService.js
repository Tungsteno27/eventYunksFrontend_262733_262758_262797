import AuthService from './AuthService.js';

const BASE_URL = 'http://localhost:8080/api';



class TicketService {

    static getHeaders() {
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${AuthService.getToken()}`
        };
    }

    // lee el cuerpo como texto para no romperse con respuestas vacias (204) o que no sean JSON
    static async handleResponse(response, defaultMessage) {
        const texto = await response.text();
        let data = null;
        if (texto) {
            try {
                data = JSON.parse(texto);
            } catch (e) {
                data = null;
            }
        }

        if (!response.ok) {
            if (response.status === 401) {
                AuthService.logout();
                window.location.href = 'index.html';
            }
            const detalle = data && typeof data === 'object' ? (data.error || Object.values(data).join(', ')) : '';
            const error = new Error(detalle || defaultMessage);
            error.status = response.status;
            throw error;
        }
        return data;
    }

    static async request(ruta, defaultMessage) {
        let response;
        try {
            response = await fetch(`${BASE_URL}${ruta}`, { headers: this.getHeaders() });
        } catch (e) {
            throw new Error('No se pudo conectar con el servidor.');
        }
        return this.handleResponse(response, defaultMessage);
    }


    static ticketActivo(raw) {
        return {
            id: raw.id,
            codigo: raw.codigoQr,
            codigoVisible: raw.codigoVisible,
            zona: raw.tipoBoleto,
            evento: raw.evento,
            fecha: raw.fechaEvento,
            recinto: raw.recinto,
            direccion: raw.direccion,
            fila: raw.fila,
            asiento: raw.asiento,
            precio: Number(raw.precio),
            estado: raw.estado
        };
    }

    static ticketHistorial(raw) {
        const [fila, asiento] =
            String(raw.ubicacion ?? '').split('-');
        return {
            id: raw.ticketId,
            evento: raw.evento,
            fechaCompra: raw.fechaCompra,
            zona: raw.tipoBoleto,
            fila,
            asiento,
            precio: Number(raw.precioPagado),
            estado: raw.estado
        };
    }
    
    static async activos() {
        const data = await this.request('/tickets/activos', 'Error al obtener los tickets');
        return data.map(raw => this.ticketActivo(raw));
    }

    static async historial() {
        const data = await this.request('/tickets/historial', 'Error al obtener el historial');
        return data.map(raw => this.ticketHistorial(raw));
    }

    static async perfil() {
        const guardado = AuthService.getUser() || {};
        const data = await this.request('/asistentes/me', 'Error al obtener el perfil');
        return {
            nombre: data.nombre ?? guardado.nombre ?? '',
            correo: data.correo ?? guardado.correo ?? ''
        };
    }
}

export default TicketService;