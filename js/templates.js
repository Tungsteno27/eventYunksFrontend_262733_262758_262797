import { escapeHtml, formatoFecha, formatoPrecio } from './utils.js';

export const eventoCardTemplate = (evento) => {

    const cancelado = evento.estado === 'CANCELADO';
    const finalizado = evento.estado === 'FINALIZADO';

    let claseEstado = '';

    if (cancelado) {
        claseEstado = 'cancelado';
    } else if (finalizado) {
        claseEstado = 'finalizado';
    } else {
        claseEstado = 'vigente';
    }

    let precio = 'Consultar disponibilidad';

    if (cancelado) {
        precio = 'Venta suspendida';
    } else if (finalizado) {
        precio = 'Ya ocurrió · Sin venta de boletos';
    } else if (evento.precioDesde != null) {
        precio = `Desde ${formatoPrecio(evento.precioDesde)}`;
    }

    const imagen = evento.urlImagen || 'img/evento-musica.jpg';

    return `
        <a class="tarjeta" href="evento.html?id=${encodeURIComponent(evento.id)}">

            <div class="portada ${cancelado ? 'cancelado-img' : ''}">
                <img
                    src="${escapeHtml(imagen)}"
                    alt="${escapeHtml(evento.nombre)}">

                <span class="etiqueta ${claseEstado}">
                    ${escapeHtml(evento.etiqueta)}
                </span>
            </div>

            <div class="info">
                <h3>${escapeHtml(evento.nombre)}</h3>

                <p>${formatoFecha(evento.fecha)}</p>

                <p>${escapeHtml(evento.recinto)}</p>

                <p>
                    <small>
                        Organiza: ${escapeHtml(evento.organizador)}
                    </small>
                </p>

                <p class="precio">${precio}</p>
            </div>

        </a>
    `;
};