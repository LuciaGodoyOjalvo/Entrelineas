/* =========================================================
   Entrelíneas · motor.js
   Lógica de la aplicación: estado del usuario (localStorage),
   cálculos, filtros y operaciones. No toca el DOM.
   Necesita tipos.js cargado antes.
   ========================================================= */
"use strict";

/* =========================================================
   Estado del usuario (localStorage)
   ========================================================= */
const CLAVE_ESTADO = "entrelineas-estado";

function leerEstado() {
    try {
        const guardado = JSON.parse(localStorage.getItem(CLAVE_ESTADO));
        if (guardado) return { ...structuredClone(ESTADO_INICIAL), ...guardado };
    } catch (e) {
        /* localStorage no disponible: se usa el estado inicial */
    }
    return structuredClone(ESTADO_INICIAL);
}

function guardarEstado(estado) {
    try {
        localStorage.setItem(CLAVE_ESTADO, JSON.stringify(estado));
    } catch (e) {
        /* sin persistencia, no pasa nada */
    }
}

/* =========================================================
   Utilidades
   ========================================================= */

/* Escapa texto antes de meterlo en HTML */
function escaparHTML(texto) {
    return String(texto)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}

/* Quita tildes y pasa a minúsculas para buscar sin importar cómo se escriba */
function normalizar(texto) {
    return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function capitalizar(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function soloFecha(fecha) {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

function mismoMes(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function formatearFecha(fecha) {
    return `${DIAS_SEMANA[fecha.getDay()]} ${fecha.getDate()} de ${MESES[fecha.getMonth()]}`;
}

/* Color de avatar de cada persona (siempre el mismo para el mismo nombre) */
const AVATARES = { Marta: "avatar--rosa", Javier: "avatar--turquesa", Aurora: "avatar--rosa-suave", "Tú": "avatar--turquesa" };
const COLORES_AVATAR = ["avatar--rosa", "avatar--turquesa", "avatar--rosa-suave"];
function colorAvatar(nombre) {
    if (AVATARES[nombre]) return AVATARES[nombre];
    const suma = [...nombre].reduce((total, letra) => total + letra.charCodeAt(0), 0);
    return COLORES_AVATAR[suma % COLORES_AVATAR.length];
}

/* =========================================================
   Clubes
   ========================================================= */
function buscarClub(idClub) {
    return CLUBES.find((c) => c.id === idClub);
}

function buscarClubPorLibro(idLibro) {
    return CLUBES.find((c) => c.libro === idLibro);
}

function esMiembro(estado, idClub) {
    return estado.misClubes.includes(idClub);
}

/* Miembros contando al usuario si está apuntado */
function miembrosDe(club, estado) {
    return club.miembros + (esMiembro(estado, club.id) ? 1 : 0);
}

function ciudadesPresenciales() {
    return [...new Set(CLUBES.filter((c) => !c.esEnLinea).map((c) => c.ciudad))].sort();
}

function generosDeClubes() {
    return [...new Set(CLUBES.map((c) => c.genero))].sort();
}

/* filtros = { texto, ciudad, modalidad, genero } (vacío = sin filtrar) */
function filtrarClubes(filtros) {
    const texto = normalizar(filtros.texto || "");
    return CLUBES.filter((club) => {
        const libro = LIBROS[club.libro];
        const buscable = normalizar(`${club.nombre} ${libro.titulo} ${libro.autor} ${club.ciudad}`);
        return (!texto || buscable.includes(texto))
            && (!filtros.ciudad || club.ciudad === filtros.ciudad)
            && (!filtros.modalidad || club.modalidad === filtros.modalidad)
            && (!filtros.genero || club.genero === filtros.genero);
    });
}

/* Une o saca al usuario del club. Devuelve true si ahora es miembro. */
function alternarMiembro(estado, idClub) {
    const club = buscarClub(idClub);
    if (esMiembro(estado, idClub)) {
        estado.misClubes = estado.misClubes.filter((c) => c !== idClub);
    } else {
        estado.misClubes.push(idClub);
        // Al unirse, el libro del club pasa a sus lecturas pendientes
        if (!(club.libro in estado.progreso)) estado.progreso[club.libro] = 0;
    }
    guardarEstado(estado);
    return esMiembro(estado, idClub);
}

/* =========================================================
   Calendario
   ========================================================= */

/* Clubes que quedan en una fecha, ordenados por hora */
function quedadasDe(fecha, estado, soloMios) {
    return CLUBES
        .filter((club) => club.quedaEl(fecha))
        .filter((club) => !soloMios || esMiembro(estado, club.id))
        .sort((a, b) => a.hora.localeCompare(b.hora));
}

/* =========================================================
   Lecturas
   ========================================================= */

/* Devuelve "leyendo", "pendiente" o "terminado" según el progreso */
function estadoLectura(idLibro, estado) {
    const cap = estado.progreso[idLibro] ?? 0;
    if (cap >= LIBROS[idLibro].capitulos) return "terminado";
    return cap > 0 ? "leyendo" : "pendiente";
}

function misLibros(estado) {
    return Object.keys(estado.progreso).filter((id) => LIBROS[id]);
}

function librosPorEstado(estado) {
    const grupos = { leyendo: [], pendiente: [], terminado: [] };
    misLibros(estado).forEach((id) => grupos[estadoLectura(id, estado)].push(id));
    return grupos;
}

function capitulosLeidos(estado) {
    return misLibros(estado).reduce((suma, id) => suma + estado.progreso[id], 0);
}

/* Libros que el usuario aún no tiene en sus lecturas */
function librosDisponibles(estado) {
    return Object.keys(LIBROS).filter((id) => !(id in estado.progreso));
}

/* Marca el siguiente capítulo como leído. Devuelve el capítulo actual. */
function avanzarCapitulo(estado, idLibro) {
    estado.progreso[idLibro] = Math.min(LIBROS[idLibro].capitulos, estado.progreso[idLibro] + 1);
    guardarEstado(estado);
    return estado.progreso[idLibro];
}

function retrocederCapitulo(estado, idLibro) {
    estado.progreso[idLibro] = Math.max(0, estado.progreso[idLibro] - 1);
    guardarEstado(estado);
}

function quitarLectura(estado, idLibro) {
    delete estado.progreso[idLibro];
    guardarEstado(estado);
}

function releerLibro(estado, idLibro) {
    estado.progreso[idLibro] = 0;
    guardarEstado(estado);
}

function anadirPendiente(estado, idLibro) {
    estado.progreso[idLibro] = 0;
    guardarEstado(estado);
}

/* =========================================================
   Debates
   ========================================================= */

/* Libros con algún capítulo leído: primero los que se están leyendo */
function librosConDebate(estado) {
    const leyendoPrimero = (id) => (estadoLectura(id, estado) === "leyendo" ? 0 : 1);
    return misLibros(estado)
        .filter((id) => estado.progreso[id] > 0)
        .sort((a, b) => leyendoPrimero(a) - leyendoPrimero(b));
}

/* ¿Puede el usuario abrir el hilo de este capítulo? */
function capituloAbierto(estado, idLibro, cap) {
    return Number.isInteger(cap) && cap >= 1 && cap <= (estado.progreso[idLibro] ?? 0);
}

/* Mensajes de ejemplo + los escritos por el usuario */
function mensajesDe(estado, idLibro, cap) {
    const ejemplo = (MENSAJES[idLibro] && MENSAJES[idLibro][cap]) || [];
    const propios = (estado.mensajes[`${idLibro}-${cap}`] || []).map((m) => new Mensaje(m.autor, m.texto));
    return ejemplo.concat(propios);
}

function publicarMensaje(estado, idLibro, cap, texto) {
    const clave = `${idLibro}-${cap}`;
    const mensaje = new Mensaje("Tú", texto);
    estado.mensajes[clave] = estado.mensajes[clave] || [];
    estado.mensajes[clave].push({ autor: mensaje.autor, texto: mensaje.texto });
    guardarEstado(estado);
    return mensaje;
}
