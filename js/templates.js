// cosos del willian
const formatoFecha = (fecha) => {
    return new Date(fecha).toLocaleString('es-MX', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const formatoFechaLarga = (fecha) => {
    const date = new Date(fecha);
    const dia = date.toLocaleDateString('es-MX', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
    const hora = date.toLocaleTimeString('es-MX', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
    return `${dia} · ${hora} h`;
};

const formatoPrecio = (precio) => {
    return Number(precio).toLocaleString('es-MX', {
        style: 'currency',
        currency: 'MXN'
    });
};
// no seas pu willian
const claseDeEstado = (estado) => {
    if (estado === 'CANCELADO') {
        return 'cancelado';
    }
    if (estado === 'FINALIZADO') {
        return 'finalizado';
    }
    return 'vigente';
};

export const eventoCardTemplate = (evento) => {

    const cancelado = evento.estado === 'CANCELADO';
    const finalizado = evento.estado === 'FINALIZADO';

    let textoPrecio = 'Consultar disponibilidad';

    if (cancelado) {
        textoPrecio = 'Venta suspendida';
    } else if (finalizado) {
        textoPrecio = 'Ya ocurrió · Sin venta de boletos';
    } else if (evento.precioDesde != null) {
        textoPrecio = `Desde ${formatoPrecio(evento.precioDesde)}`;
    }

    const imagen = evento.urlImagen || 'img/evento-musica.jpg';

    return `
        <a class="tarjeta" href="evento.html?id=${encodeURIComponent(evento.id)}">
            <div class="portada ${cancelado ? 'cancelado-img' : ''}">
                <img src="${imagen}" alt="${evento.nombre}">
                <span class="etiqueta ${claseDeEstado(evento.estado)}">${evento.etiqueta}</span>
            </div>
            <div class="info">
                <h3>${evento.nombre}</h3>
                <p>${formatoFecha(evento.fecha)}</p>
                <p>${evento.recinto}</p>
                <p><small>Organiza: ${evento.organizador}</small></p>
                <p class="precio">${textoPrecio}</p>
            </div>
        </a>
    `;
};

// ps un asiento disponible se puede marcar uno apartado o vendido solo se muestra
const asientoTemplate = (asiento, zona, ventaDisponible) => {
    const sePuedeElegir = ventaDisponible && zona.enVenta && asiento.estado === 'DISPONIBLE';

    if (sePuedeElegir) {
        return `
            <label class="asiento">
                <input type="checkbox" value="${asiento.id}" data-precio="${zona.precio}"aria-label="Asiento ${asiento.numero}">
                <span>${asiento.numero}</span>
            </label>`;
    }

    const claseAsiento = asiento.estado === 'APARTADO' ? 'apartado' : 'vendido';
    return `<span class="asiento ${claseAsiento}" title="No disponible">${asiento.numero}</span>`;
};

const zonaTemplate = (zona, ventaDisponible) => {
    const textoPrecio = zona.enVenta ? formatoPrecio(zona.precio) : 'Sin venta';
    const filasHtml = zona.filas.map(filaDeAsientos => `
        <div class="fila-asientos">
            <span class="letra">${filaDeAsientos.fila}</span>
            ${filaDeAsientos.asientos.map(asiento => asientoTemplate(asiento, zona, ventaDisponible)).join('')}
        </div>`).join('');

    return `
        <p class="zona-titulo">${zona.nombre} · ${textoPrecio} · ${zona.disponibles} disponibles</p>
        ${filasHtml}`;
};

export const eventoDetalleTemplate = (evento) => {
    let textoArtistas = 'Por anunciar';

    if (evento.artistas.length > 0) {
        textoArtistas = evento.artistas
            .map(artista => `${artista.nombre} <small>(${artista.generoMusical})</small>`)
            .join(', ');
    }

    let avisoVenta = '';
    if (!evento.ventaDisponible) {
        avisoVenta = '<p class="aviso fallo">La venta de boletos no esta disponible para este evento</p>';
    }

    const imagen = evento.urlImagen || 'img/evento-musica.jpg';
    const zonasHtml = evento.zonas.map(zona => zonaTemplate(zona, evento.ventaDisponible)).join('');

    return `
        <section class="asientos-columnas">
            <div>
                <div class="portada ${evento.estado === 'CANCELADO' ? 'cancelado-img' : ''}">
                    <img src="${imagen}" alt="${evento.nombre}">
                    <span class="etiqueta ${claseDeEstado(evento.estado)}">${evento.etiqueta}</span>
                </div>
                <h1>${evento.nombre}</h1>
                <p>${formatoFecha(evento.fecha)}</p>
                <p>${evento.recinto.nombre}, ${evento.recinto.direccion}, ${evento.recinto.ciudad}</p>
                <p><small>Organiza: ${evento.organizador.nombre} (${evento.organizador.eventosRealizados} eventos realizados)</small></p>
                <p><strong>Artistas:</strong> ${textoArtistas}</p>
                <p>${evento.descripcion}</p>
            </div>
            <div>
                <h2>Elige tus asientos</h2>
                ${avisoVenta}
                <ul class="leyenda">
                    <li><span class="cuadro"></span> Disponible</li>
                    <li><span class="cuadro seleccionado"></span> Seleccionado</li>
                    <li><span class="cuadro apartado"></span> Apartado</li>
                    <li><span class="cuadro vendido"></span> Vendido</li>
                </ul>
                <div class="croquis caja" id="croquis">
                    <p class="escenario">Escenario</p>
                    ${zonasHtml}
                </div>
                <div class="caja">
                    <p id="seleccion-texto">aun no seleccionas asientos</p>
                    <button id="continuar" class="boton completo" type="button" disabled>Continuar</button>
                </div>
            </div>
        </section>`;
};

export const seleccionTexto = (cantidad, total) => {
    if (cantidad === 0) {
        return 'aun no seleccionas asientos';
    }
    return `${cantidad} asiento(s), Total ${formatoPrecio(total)}`;
};


export const resumenTemplate = (resumen) => {

    const boletosHtml = resumen.boletos.map(boleto => {
        const esVip = String(boleto.tipo).toUpperCase() === 'VIP';
        return `
            <div class="boleto">
                <p class="linea"><strong class="${esVip ? 'vip' : ''}">${boleto.tipo} · Fila ${boleto.fila} · Asiento ${boleto.numero}</strong> <strong>${formatoPrecio(boleto.precio)}</strong></p>
            </div>`;
    }).join('');

    const textoBoletos = resumen.cantidad === 1 ? 'boleto' : 'boletos';

    return `
        <section class="caja resumen-superior">
            <div>
                <p class="titulo-seccion">Evento</p>
                <h2>${resumen.evento}</h2>
                <p>${formatoFechaLarga(resumen.fecha)}</p>
                <p>${resumen.recinto} · ${resumen.direccion}</p>
                <p>${resumen.organizador}</p>
            </div>
            <div>
                <h3 class="titulo-seccion">Boletos seleccionados (${resumen.cantidad})</h3>
                ${boletosHtml}
            </div>
        </section>

        <section class="caja">
            <h3 class="titulo-seccion">Desglose de pago</h3>
            <p class="linea"><span class="suave">Subtotal · ${resumen.cantidad} ${textoBoletos}</span> <span>${formatoPrecio(resumen.subtotal)}</span></p>
            <hr>
            <p class="linea total"><strong>Total</strong> <strong class="precio">${formatoPrecio(resumen.total)}</strong></p>
        </section>

        <h3 class="titulo-seccion">Método de pago</h3>
        <div class="caja fila metodo-pago">
            <span class="avatar marca">VISA</span>
            <span>
                <strong>${resumen.metodoPago}</strong>
                <small>Solo para demostración · no se realiza cobro real</small>
            </span>
        </div>

        <div class="acciones horizontal">
            <button id="confirmar" class="boton" type="button">Confirmar y pagar · ${formatoPrecio(resumen.total)}</button>
            <a class="boton secundario" href="evento.html?id=${resumen.eventoId}">Cancelar compra</a>
        </div>`;
};

const ESTADOS_PAGO = {
    PENDIENTE: {
        claseAviso: 'espera',
        icono: '⏳',
        titulo: 'Espere un momento',
        mensaje: 'Estamos procesando tu transacción. Por favor espera un momento.',
        etiquetaAviso: 'Estado: Pendiente',
        claseTicket: 'espera',
        textoTicket: 'Espera',
        tituloDetalle: 'Detalle de transacción'
    },
    APROBADO: {
        claseAviso: 'exito',
        icono: '✓',
        titulo: 'Compra realizada con exito',
        mensaje: 'Ya puedes verlos los cambios en tus tickets',
        etiquetaAviso: 'Estado: Aprobado',
        claseTicket: 'vigente',
        textoTicket: 'Vigente',
        tituloDetalle: 'Comprobante de pago'
    },
    RECHAZADO: {
        claseAviso: 'fallo',
        icono: '✕',
        titulo: 'Error en el pago',
        mensaje: 'Error al procesar el pago. La compra no se ha realizado.',
        etiquetaAviso: 'Estado: Cancelado',
        claseTicket: 'cancelado',
        textoTicket: 'Cancelado',
        tituloDetalle: 'Detalle de transacción'
    }
};

const ticketPagoTemplate = (ticket, estado) => {
    const esVip = String(ticket.tipoBoleto).toUpperCase() === 'VIP';

    return `
        <article class="tarjeta ticket ${esVip ? 'ticket-vip' : ''}">
            <p class="linea"><span class="etiqueta">${String(ticket.tipoBoleto).toUpperCase()}</span> <span class="etiqueta ${estado.claseTicket}">${estado.textoTicket}</span></p>
            <h3>${ticket.evento}</h3>
            <p>${formatoFecha(ticket.fechaEvento)}</p>
            <p>${ticket.recinto} · ${ticket.direccion}</p>
            <p><strong>Fila ${ticket.fila} · Asiento ${ticket.asiento}</strong></p>
            <p class="precio">${formatoPrecio(ticket.precio)}</p>
        </article>`;
};

const detalleBoletos = (compra) => {
    const lista = compra.tickets
        .map(ticket => `${ticket.tipoBoleto} ${ticket.fila}-${ticket.asiento}`)
        .join(' + ');
    return `${compra.cantidadTickets} (${lista})`;
};

const detallePagoTemplate = (compra) => {
    if (compra.estadoPago === 'APROBADO') {
        return `
            <section class="caja blanca">
                <h2 class="titulo-seccion">${ESTADOS_PAGO.APROBADO.tituloDetalle}</h2>
                <p class="linea"><span class="suave">Monto cobrado</span> <strong class="verde">${formatoPrecio(compra.total)}</strong></p>
                <p class="linea"><span class="suave">Método</span> <strong>${compra.metodoPago}</strong></p>
                <p class="linea"><span class="suave">Folio</span> <strong class="precio">#${compra.folio}</strong></p>
            </section>`;
    }

    return `
        <section class="caja blanca">
            <h2 class="titulo-seccion">${ESTADOS_PAGO[compra.estadoPago].tituloDetalle}</h2>
            <p class="linea"><span class="suave">Monto</span> <strong>${formatoPrecio(compra.total)}</strong></p>
            <p class="linea"><span class="suave">Método</span> <strong>${compra.metodoPago}</strong></p>
            <p class="linea"><span class="suave">Boletos</span> <strong>${detalleBoletos(compra)}</strong></p>
        </section>`;
};

const accionesPagoTemplate = `
    <div class="acciones horizontal">
        <a class="boton" href="mis-tickets.html">Ver mis tickets</a>
        <a class="boton secundario" href="catalogo.html">Volver al catálogo</a>
    </div>`;

export const pagoTemplate = (compra) => {
    const estado = ESTADOS_PAGO[compra.estadoPago];
    const ticketsHtml = compra.tickets.map(ticket => ticketPagoTemplate(ticket, estado)).join('');

    const pie = compra.estadoPago === 'PENDIENTE'
        ? '<p class="caja centrado suave">No cierres esta pantalla. La confirmación llegará en instantes.</p>'
        : accionesPagoTemplate;

    return `
        <section class="aviso estado ${estado.claseAviso}">
            <h1><span class="icono" aria-hidden="true">${estado.icono}</span> ${estado.titulo}</h1>
            <p>${estado.mensaje}</p>
            <span class="etiqueta">${estado.etiquetaAviso}</span>
        </section>

        <section class="tickets-estado">${ticketsHtml}</section>

        ${detallePagoTemplate(compra)}
        ${pie}`;
};
