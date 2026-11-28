const formatoFecha = (fecha) => {
    return new Date(fecha).toLocaleString('es-MX', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const formatoPrecio = (precio) => {
    return Number(precio).toLocaleString('es-MX', {
        style: 'currency',
        currency: 'MXN'
    });
};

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
        <a class="tarjeta" href="evento.html?id=${evento.id}">

            <div class="portada ${cancelado ? 'cancelado-img' : ''}">
                <img
                    src="${imagen}"
                    alt="${evento.nombre}">

                <span class="etiqueta ${claseEstado}">
                    ${evento.etiqueta}
                </span>
            </div>

            <div class="info">
                <h3>${evento.nombre}</h3>

                <p>${formatoFecha(evento.fecha)}</p>

                <p>${evento.recinto}</p>

                <p>
                    <small>
                        Organiza: ${evento.organizador}
                    </small>
                </p>

                <p class="precio">${precio}</p>
            </div>

        </a>
    `;
};