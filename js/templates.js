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
    const monto = Number(precio);
    return monto.toLocaleString('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: Number.isInteger(monto) ? 0 : 2
    });
};

// voy a añadir unas cosas para dejar simple los tickets
const formatoFechaCorta = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-MX', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    }).replace(/\./g, '');
}

const formatoHora = (valor) => {
    if (valor == null || valor === '') {
        return '';
    }
    const texto = String(valor);
    const simple = texto.match(/^(\d{1,2}):(\d{2})/);
    if (simple && !texto.includes('T') && !texto.includes('-')) {
        return `${simple[1].padStart(2, '0')}:${simple[2]}`;
    }
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) {
        return '';
    }
    return fecha.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false });
};

const escapar = (valor) => {
    return String(valor ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

// no seas willian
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

const asientoTemplate = (asiento, zona, ventaDisponible, fila) => {
    const sePuedeElegir = ventaDisponible && zona.enVenta && asiento.estado === 'DISPONIBLE';

    if (sePuedeElegir) {
        return `
            <label class="asiento">
                <input type="checkbox" value="${asiento.id}" data-precio="${zona.precio}" data-zona="${escapar(zona.nombre)}" data-fila="${escapar(fila)}" data-numero="${escapar(asiento.numero)}" aria-label="${escapar(zona.nombre)} fila ${escapar(fila)} asiento ${escapar(asiento.numero)}">
                <span>${asiento.numero}</span>
            </label>`;
    }

    const claseAsiento = asiento.estado === 'APARTADO' ? 'apartado' : 'vendido';
    return `<span class="asiento ${claseAsiento}" title="No disponible">${asiento.numero}</span>`;
};

const esVipZona = (nombre) => String(nombre).toUpperCase() === 'VIP';

const zonaTemplate = (zona, ventaDisponible) => {
    const textoPrecio = zona.enVenta ? formatoPrecio(zona.precio) : 'Sin venta';
    const filasHtml = zona.filas.map(filaDeAsientos => `
        <div class="fila-asientos">
            <span class="letra">${filaDeAsientos.fila}</span>
            ${filaDeAsientos.asientos.map(asiento => asientoTemplate(asiento, zona, ventaDisponible, filaDeAsientos.fila)).join('')}
        </div>`).join('');

    return `
        <p class="zona-titulo ${esVipZona(zona.nombre) ? 'vip' : ''}">${zona.nombre} · ${zona.filas.reduce((suma, fila) => suma + fila.asientos.length, 0)} asientos · ${textoPrecio}</p>
        ${filasHtml}`;
};

// artistas del event
const TITULOS_ARTISTAS = {
    CANCELADO: 'Artistas que se iban a presentar',
    FINALIZADO: 'Artistas que se presentaron'
};

const artistaItemTemplate = (artista) => {
    const nombre = escapar(artista.nombre || 'Artista por confirmar');
    const foto = artista.urlFoto || artista.urlImagen || artista.foto || artista.imagen || artista.avatar || '';
    const genero = artista.generoMusical || artista.genero || '';
    const horario = formatoHora(
        artista.horario ?? artista.horaPresentacion ?? artista.hora ?? artista.horaInicio ??
        artista.horarioPresentacion ?? artista.fechaPresentacion
    );

    const detalle = [escapar(genero), horario ? `${horario} h` : ''].filter(Boolean).join(' · ');

    const imagen = foto
        ? `<img class="avatar" src="${escapar(foto)}" alt="Foto de ${nombre}" onerror="this.onerror=null;this.src='img/avatar-artista.png'">`
        : `<picture>
                <source media="(prefers-color-scheme: dark)" srcset="img/avatar-artista-oscuro.png">
                <img class="avatar" src="img/avatar-artista.png" alt="Foto de ${nombre}">
           </picture>`;

    return `
        <li class="artista">
            ${imagen}
            <div>
                <strong>${nombre}</strong>
                <small>${detalle || 'Horario por confirmar'}</small>
            </div>
        </li>`;
};

export const artistasTemplate = (artistas = [], estado = '') => {
    const titulo = TITULOS_ARTISTAS[estado] || 'Artistas en el evento';
    const lista = Array.isArray(artistas) ? artistas : [];

    if (lista.length === 0) {
        return `
            <section class="bloque" id="lineup">
                <h2>${titulo}</h2>
                <p class="suave">Por anunciar</p>
            </section>`;
    }

    return `
        <section class="bloque" id="lineup">
            <h2>${titulo}</h2>
            <ul class="lista-artistas">${lista.map(artistaItemTemplate).join('')}</ul>
        </section>`;
};

// el detalle del organizador
const metaOrganizador = (organizador, ciudadRespaldo) => {
    const realizados = organizador.eventosRealizados;
    const textoEventos = realizados == null
        ? ''
        : `${realizados} ${Number(realizados) === 1 ? 'evento realizado' : 'eventos realizados'}`;
    const ciudad = organizador.ciudad || ciudadRespaldo || '';
    return [textoEventos, ciudad].filter(Boolean).join(' · ');
};

export const organizadorTemplate = (organizador, ciudadRespaldo = '') => {
    const datos = organizador && typeof organizador === 'object' ? organizador : { nombre: organizador };
    const nombre = escapar(datos.nombre || 'Organizador por confirmar');
    const inicial = escapar((datos.nombre || '?').trim().charAt(0).toUpperCase() || '?');
    const meta = escapar(metaOrganizador(datos, ciudadRespaldo));

    const contacto = [
        datos.correo ? `<p class="linea"><span class="suave">Correo</span> <strong>${escapar(datos.correo)}</strong></p>` : '',
        datos.telefono ? `<p class="linea"><span class="suave">Teléfono</span> <strong>${escapar(datos.telefono)}</strong></p>` : ''
    ].join('');

    return `
        <section class="bloque" id="organizador">
            <button id="abrir-organizador" class="organizador-card" type="button" aria-haspopup="dialog">
                <span class="avatar" aria-hidden="true">${inicial}</span>
                <span class="organizador-datos">
                    <small>Organizador</small>
                    <strong>${nombre}</strong>
                    <small>${meta}</small>
                </span>
                <span class="chevron" aria-hidden="true">›</span>
            </button>

            <dialog id="organizador-dialog" class="modal" aria-labelledby="organizador-titulo">
                <div class="organizador-cabecera">
                    <span class="avatar grande" aria-hidden="true">${inicial}</span>
                    <div>
                        <small class="suave">Organizador</small>
                        <h2 id="organizador-titulo">${nombre}</h2>
                        <p class="suave">${meta}</p>
                    </div>
                </div>
                ${contacto ? `<div class="caja blanca organizador-contacto">${contacto}</div>` : ''}
                <h3 class="titulo-seccion">Eventos del organizador</h3>
                <div id="organizador-eventos"><p class="suave">Cargando eventos...</p></div>
                <button class="boton secundario" type="button" data-cerrar-dialog>Cerrar</button>
            </dialog>
        </section>`;
};

export const organizadorEventosTemplate = (eventos = [], eventoActualId = null) => {
    if (!eventos.length) {
        return '<p class="suave">Este organizador aún no tiene eventos publicados.</p>';
    }
    return `<ul class="lista-vertical">${eventos.map(item => {
        const clase = claseDeEstado(item.estado);
        const actual = String(item.id) === String(eventoActualId);
        return `
            <li>
                <a class="boleto organizador-evento" href="evento.html?id=${encodeURIComponent(item.id)}">
                    <span>
                        <strong>${escapar(item.nombre)}</strong>
                        <small>${item.fecha ? formatoFecha(item.fecha) : ''}${actual ? ' · Estás aquí' : ''}</small>
                    </span>
                    ${item.etiqueta ? `<span class="etiqueta ${clase}">${escapar(item.etiqueta)}</span>` : ''}
                </a>
            </li>`;
    }).join('')}</ul>`;
};

// zones y los precios
const zonasPreciosTemplate = (zonas = []) => `
    <section class="bloque" id="zonas-precios">
        <h2>Zonas y precios</h2>
        <div class="zonas-precios">
            ${zonas.map(zona => `
                <article class="zona-card ${esVipZona(zona.nombre) ? 'zona-card-vip' : ''}">
                    <p class="linea"><strong class="zona-nombre">${zona.nombre}</strong> <strong class="zona-precio">${zona.enVenta ? formatoPrecio(zona.precio) : 'Sin venta'}</strong></p>
                    <p>Acceso a zona ${zona.nombre}.</p>
                    <p class="suave zona-leyenda">Asientos numerados · Elige en el croquis</p>
                </article>`).join('')}
        </div>
    </section>`;

// estado especial erick
const bannerEstadoTemplate = (evento) => {
    if (evento.estado === 'CANCELADO') {
        return `
            <section class="aviso fallo banner-estado" role="status">
                <h2><span class="icono" aria-hidden="true">✕</span> Venta de boletos suspendida</h2>
                <p>Este evento ha sido cancelado por el organizador, no es posible adquirir boletos en este momento</p>
            </section>`;
    }
    if (evento.estado === 'FINALIZADO') {
        const dia = new Date(evento.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
        return `
            <section class="aviso banner-estado" role="status">
                <h2><span class="icono" aria-hidden="true">!</span> Este evento ya se realizó</h2>
                <p>La venta de boletos no está disponible, el evento tuvo lugar el ${dia}</p>
            </section>`;
    }
    if (!evento.ventaDisponible) {
        return `
            <section class="aviso fallo banner-estado" role="status">
                <h2><span class="icono" aria-hidden="true">✕</span> Venta no disponible</h2>
                <p>La venta de boletos no está disponible para este evento.</p>
            </section>`;
    }
    return '';
};

const capacidadTotal = (evento) => {
    if (evento.recinto && evento.recinto.capacidad) {
        return evento.recinto.capacidad;
    }
    return (evento.zonas || []).reduce((suma, zona) =>
        suma + zona.filas.reduce((sumaFilas, fila) => sumaFilas + fila.asientos.length, 0), 0);
};

export const boletosSeleccionadosTemplate = (boletos = []) => {
    if (boletos.length === 0) {
        return '<p class="suave">Aún no seleccionas asientos.</p>';
    }
    return boletos.map(boleto => `
        <div class="boleto">
            <p class="linea"><strong class="${esVipZona(boleto.zona) ? 'vip' : ''}">${boleto.zona} · Fila ${boleto.fila} · Asiento ${boleto.numero}</strong> <strong>${formatoPrecio(boleto.precio)}</strong></p>
            <small>Cantidad: 1 · Quitar desde el croquis</small>
        </div>`).join('');
};

export const eventoDetalleTemplate = (evento) => {
    const cancelado = evento.estado === 'CANCELADO';
    const finalizado = evento.estado === 'FINALIZADO';
    const sinVenta = cancelado || finalizado || !evento.ventaDisponible;

    const imagen = evento.urlImagen || 'img/evento-musica.jpg';
    const recinto = evento.recinto || {};
    const direccionCompleta = [recinto.direccion, recinto.ciudad].filter(Boolean).join(', ');
    const zonas = evento.zonas || [];
    const zonasHtml = zonas.map(zona => zonaTemplate(zona, evento.ventaDisponible)).join('');

    const accionPrincipal = sinVenta
        ? '<a class="boton secundario" href="catalogo.html">Volver al catálogo</a>'
        : '<button id="ir-asientos" class="boton" type="button">Ver recinto y elegir asientos</button>';

    const vistaAsientos = sinVenta ? '' : `
        <section id="vista-asientos" class="oculto" aria-label="Selección de asientos">
            <button id="regresar-asientos" class="volver volver-boton" type="button">← Regresar</button>
            <p class="suave">${escapar(evento.nombre)} · ${formatoFechaCorta(evento.fecha)} · ${formatoHora(evento.fecha)} h</p>
            <h1 class="recinto-titulo">${escapar(recinto.nombre)}</h1>
            <p class="suave">${escapar(direccionCompleta)}</p>
            <p class="suave">Capacidad total: ${capacidadTotal(evento)} lugares</p>
            <p class="instrucciones">Toca un asiento disponible para añadir un boleto. Tócalo de nuevo para quitarlo. Apartados y vendidos están bloqueados.</p>

            <h2 class="titulo-asientos">Asientos · Solo los disponibles se pueden elegir</h2>
            <ul class="leyenda">
                <li><span class="cuadro"></span> Disponible</li>
                <li><span class="cuadro seleccionado"></span> Seleccionado</li>
                <li><span class="cuadro apartado"></span> Apartado</li>
                <li><span class="cuadro vendido"></span> Vendido</li>
            </ul>
            <div class="croquis caja" id="croquis">
                <p class="escenario centrado">Escenario</p>
                ${zonasHtml}
            </div>

            <section class="caja seleccion-resumen" aria-live="polite">
                <h3 id="seleccion-titulo">Boletos seleccionados (0)</h3>
                <div id="seleccion-lista"><p class="suave">Aún no seleccionas asientos.</p></div>
                <p class="linea total"><span class="suave" id="seleccion-texto">Total · 0 boletos</span> <strong id="seleccion-total" class="cifra-total">${formatoPrecio(0)}</strong></p>
            </section>

            <div class="acciones horizontal">
                <button id="continuar" class="boton" type="button" disabled>Comprar boletos · ${formatoPrecio(0)}</button>
                <button id="cancelar-seleccion" class="boton secundario" type="button">Cancelar</button>
            </div>
        </section>`;

    return `
        <div class="detalle-evento">
            <section id="vista-detalle">
                <a class="volver" href="catalogo.html">← Regresar</a>

                <div class="portada ${cancelado ? 'cancelado-img' : ''}">
                    <img src="${escapar(imagen)}" alt="${escapar(evento.nombre)}">
                    <span class="etiqueta ${claseDeEstado(evento.estado)}">${escapar(evento.etiqueta)}</span>
                </div>

                ${bannerEstadoTemplate(evento)}

                <h1 class="evento-titulo">${escapar(evento.nombre)}</h1>
                <p class="evento-fecha"><strong>${formatoFechaLarga(evento.fecha)}</strong></p>
                <p>${escapar(recinto.nombre)}</p>
                <p class="suave">${escapar(direccionCompleta)}</p>

                <section class="bloque" id="descripcion">
                    <h2>Descripción</h2>
                    <p>${escapar(evento.descripcion || 'Sin descripción disponible.')}</p>
                </section>

                ${organizadorTemplate(evento.organizador, recinto.ciudad)}
                ${artistasTemplate(evento.artistas, evento.estado)}
                ${sinVenta ? '' : zonasPreciosTemplate(zonas)}

                <div class="acciones horizontal">${accionPrincipal}</div>
            </section>
            ${vistaAsientos}
        </div>`;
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

// ahora si la version majorada para el coso de mis tickets, perfil, lo de 
// tickets activos, historial y acceso
const ESTADOS_TICKET = {
    VIGENTE: { clase: 'vigente', texto: '✓ Vigente', plano: 'Vigente' },
    USADO: { clase: 'usado', texto: 'Usado', plano: 'Usado' },
    CANCELADO: { clase: 'cancelado', texto: 'Cancelado', plano: 'Cancelado' }
};

const estadoTicket = (estado) => ESTADOS_TICKET[estado] || ESTADOS_TICKET.VIGENTE;

// no es un QR funcional, solo lo genero y yap
const semilla = (texto) => {
    let h = 1779033703 ^ texto.length;
    for (let i = 0; i < texto.length; i++) {
        h = Math.imul(h ^ texto.charCodeAt(i), 3432918353);
        h = (h << 13) | (h >>> 19);
    }
    return () => {
        h = Math.imul(h ^ (h >>> 16), 2246822507);
        h = Math.imul(h ^ (h >>> 13), 3266489909);
        return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
};

export const qrTemplate = (codigo) => {
    const N = 21;
    const azar = semilla(String(codigo));
    const celdas = [];

    const esBuscador = (x, y) => {
        const dentro = (cx, cy) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
        return dentro(0, 0) || dentro(N - 7, 0) || dentro(0, N - 7);
    };
    const esSeparador = (x, y) => {
        const cerca = (cx, cy) => x >= cx - 1 && x <= cx + 7 && y >= cy - 1 && y <= cy + 7;
        return cerca(0, 0) || cerca(N - 7, 0) || cerca(0, N - 7);
    };
    const buscadorOscuro = (x, y) => {
        const origenes = [[0, 0], [N - 7, 0], [0, N - 7]];
        for (const [cx, cy] of origenes) {
            if (x >= cx && x < cx + 7 && y >= cy && y < cy + 7) {
                const dx = x - cx;
                const dy = y - cy;
                const anillo = dx === 0 || dx === 6 || dy === 0 || dy === 6;
                const centro = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
                return anillo || centro;
            }
        }
        return false;
    };

    for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
            const oscuro = esBuscador(x, y)
                ? buscadorOscuro(x, y)
                : (!esSeparador(x, y) && azar() > 0.52);
            if (oscuro) {
                celdas.push(`M${x + 1} ${y + 1}h1v1h-1z`);
            }
        }
    }

    return `
        <svg viewBox="0 0 ${N + 2} ${N + 2}" shape-rendering="crispEdges" role="img" aria-label="Código QR ilustrativo ${escapar(codigo)}" xmlns="http://www.w3.org/2000/svg">
            <path d="${celdas.join('')}" fill="currentColor"/>
        </svg>`;
};

const etiquetaZona = (zona) =>
    `<span class="etiqueta zona ${esVipZona(zona) ? 'vip' : ''}">${escapar(String(zona).toUpperCase())}</span>`;

const asientoTexto = (ticket) => `Fila ${escapar(ticket.fila)} · Asiento ${escapar(ticket.asiento)}`;

const lugarTexto = (ticket) =>
    [ticket.recinto, ticket.direccion].filter(Boolean).map(escapar).join(' · ') || 'Recinto por confirmar';

export const perfilTemplate = (perfil) => `
    <h1 class="perfil-nombre">${escapar(perfil.nombre || 'Asistente')}</h1>
    <p class="suave perfil-correo">${escapar(perfil.correo || '')}</p>`;

export const ticketTemplate = (ticket) => {
    const estado = estadoTicket(ticket.estado);
    const vigente = ticket.estado === 'VIGENTE';
    const esVip = esVipZona(ticket.zona);

    const bloqueQr = vigente
        ? `<figure class="qr-figura">
                <div class="qr">${qrTemplate(ticket.codigo)}</div>
                <figcaption class="suave">Código QR · ${escapar(ticket.codigo)}<br><small>(Ilustrativo — no funcional)</small></figcaption>
           </figure>`
        : `<p class="codigo-invalido">Código no válido · Ticket ${estado.plano}</p>`;

    return `
        <article class="tarjeta ticket ticket-card ${esVip ? 'ticket-vip' : ''} ticket-${estado.clase}" data-ticket="${escapar(ticket.codigo)}">
            <p class="linea">${etiquetaZona(ticket.zona)} <span class="etiqueta ${estado.clase}">${estado.texto}</span></p>
            <h3>${escapar(ticket.evento)}</h3>
            <p><span aria-hidden="true">📅</span> ${ticket.fecha ? formatoFechaLarga(ticket.fecha) : 'Fecha por confirmar'}</p>
            <p><span aria-hidden="true">📍</span> ${lugarTexto(ticket)}</p>
            <div class="ticket-asiento">
                <strong class="${esVip ? 'vip' : ''}"><span aria-hidden="true">🪑</span> ${asientoTexto(ticket)}</strong>
                <span class="precio">${formatoPrecio(ticket.precio)}</span>
                <small class="suave">ID: ${escapar(ticket.codigo)}</small>
            </div>
            ${bloqueQr}
            <button class="boton" type="button" data-presentar="${escapar(ticket.codigo)}">Presentar ticket en acceso</button>
        </article>`;
};

export const historialTemplate = (historial) => `
    <div class="tabla-scroll">
        <table>
            <thead>
                <tr>
                    <th scope="col">Evento</th>
                    <th scope="col">Fecha de Compra</th>
                    <th scope="col">Tipo de Boleto</th>
                    <th scope="col">Precio Pagado</th>
                    <th scope="col">Estado</th>
                </tr>
            </thead>
            <tbody>
                ${historial.map(fila => {
                    const estado = estadoTicket(fila.estado);
                    const tipo = [fila.zona, [fila.fila, fila.asiento].filter(Boolean).join('-')].filter(Boolean).join(' ');
                    return `
                    <tr>
                        <td>${escapar(fila.evento)}</td>
                        <td>${fila.fechaCompra ? formatoFechaCorta(fila.fechaCompra) : '—'}</td>
                        <td>${escapar(tipo)}</td>
                        <td>${formatoPrecio(fila.precio)}</td>
                        <td><span class="etiqueta ${estado.clase}">${estado.plano.toLowerCase()}</span></td>
                    </tr>`;
                }).join('')}
            </tbody>
        </table>
    </div>`;

// ahora la presentación del ticket en acceso
const resumenAccesoTemplate = (ticket, { conQr = false, validado = false } = {}) => {
    const estado = estadoTicket(ticket.estado);
    const vigente = ticket.estado === 'VIGENTE';
    const validadoTexto = ticket.fechaValidacion
        ? ` · Validado: ${formatoFechaLarga(ticket.fechaValidacion).replace(' · ', ', ')}`
        : '';

    const cuerpo = validado ? '' : conQr
        ? `<figure class="qr-figura">
                <div class="qr">${qrTemplate(ticket.codigo)}</div>
                <figcaption class="suave">Código QR · ${escapar(ticket.codigo)} (Ilustrativo)</figcaption>
           </figure>
           <p class="aviso-acceso">Muestra este código al personal de acceso en la entrada del recinto</p>`
        : `<p class="codigo-invalido">Código no válido · Ticket ${estado.plano}</p>`;

    return `
        <article class="tarjeta ticket acceso-ticket ${vigente ? 'acceso-vigente' : 'acceso-inactivo'}">
            <p class="linea">${etiquetaZona(ticket.zona)} <span class="etiqueta ${estado.clase}">${estado.texto}</span></p>
            <h2>${escapar(ticket.evento)}</h2>
            <p class="suave">${ticket.fecha ? formatoFechaLarga(ticket.fecha) : ''}</p>
            <p class="suave"><span aria-hidden="true">📍</span> ${lugarTexto(ticket)}</p>
            <div class="ticket-asiento">
                <strong><span aria-hidden="true">🪑</span> ${escapar(ticket.zona)} · ${asientoTexto(ticket)}</strong>
                <span class="precio">${formatoPrecio(ticket.precio)}</span>
                <small class="${vigente ? 'id-vigente' : 'suave'}">ID: ${escapar(ticket.codigo)}${validado ? validadoTexto : ''}</small>
            </div>
            ${cuerpo}
        </article>`;
};

const FASES_ACCESO = {
    permitido: {
        clase: 'exito',
        icono: '✓',
        titulo: 'Acceso permitido',
        mensaje: 'Ticket validado correctamente. Bienvenido al evento.'
    },
    rechazado: {
        clase: 'fallo',
        icono: '✕',
        titulo: 'Acceso Rechazado',
        mensaje: 'Este ticket ya fue utilizado para acceder al evento. No es posible ingresar nuevamente.',
        pastilla: 'Ticket ya utilizado',
        nota: 'Un ticket Usado no puede utilizarse para acceder nuevamente al evento'
    },
    bloqueado: {
        clase: 'fallo',
        icono: '✕',
        titulo: 'Ticket Cancelado',
        mensaje: 'Este ticket fue cancelado y no puede utilizarse para acceder al evento',
        pastilla: 'Acceso bloqueado: Cancelado',
        nota: 'Un ticket Cancelado no puede presentarse para acceder al evento'
    }
};

export const accesoTemplate = (ticket, fase) => {
    const botonVolver = '<button class="boton secundario" type="button" data-accion="volver">Volver a Mis Tickets</button>';

    if (fase === 'listo') {
        return `
            <div class="acceso">
                ${resumenAccesoTemplate(ticket, { conQr: true })}
                <p class="caja centrado suave">Estado: Vigente · Este ticket puede presentarse para ingresar al evento</p>
                <div class="acciones horizontal">
                    <button class="boton" type="button" data-accion="validar">Validar acceso (simulación)</button>
                    ${botonVolver}
                </div>
            </div>`;
    }

    const datos = FASES_ACCESO[fase];
    const pastilla = fase === 'permitido'
        ? `Acceso concedido · ${formatoFechaLarga(ticket.fechaValidacion || new Date()).replace(/^(\d+) de (\w{3})\w* de (\d+)/, '$1 $2 $3')}`
        : datos.pastilla;

    return `
        <div class="acceso">
            <section class="aviso estado ${datos.clase}" role="status">
                <h1><span class="icono" aria-hidden="true">${datos.icono}</span> ${datos.titulo}</h1>
                <p>${datos.mensaje}</p>
                <span class="pastilla">${escapar(pastilla)}</span>
            </section>
            ${resumenAccesoTemplate(ticket, { validado: fase === 'permitido' })}
            ${fase === 'permitido'
                ? '<p class="caja centrado suave">Este ticket ya fue utilizado para acceder al evento</p>'
                : `<p class="aviso fallo nota-acceso">${datos.nota}</p>`}
            <div class="acciones horizontal">${botonVolver}</div>
        </div>`;
};

export { formatoPrecio, formatoFecha, formatoFechaLarga, formatoFechaCorta, formatoHora };