/* =========================================================
   Entrelíneas · tipos.js
   Clases del dominio (Libro, Club, Mensaje), constantes y
   datos de ejemplo. No toca el DOM ni guarda nada.
   Orden de carga: tipos.js → motor.js → app.js
   ========================================================= */
"use strict";

/* ---------- Constantes ---------- */
const DIAS_SEMANA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

/* =========================================================
   Clases
   ========================================================= */

/** Un libro que se lee en algún club. */
class Libro {
    constructor({ id, titulo, autor, capitulos, color }) {
        this.id = id;
        this.titulo = titulo;
        this.autor = autor;
        this.capitulos = capitulos;   // número total de capítulos
        this.color = color;           // color del lomo en la web
    }
}

/** Un club de lectura. Queda una vez por semana (diaSemana + hora). */
class Club {
    constructor({ id, nombre, libro, genero, modalidad, ciudad, lugar, diaSemana, hora, miembros, plazas, descripcion }) {
        this.id = id;
        this.nombre = nombre;
        this.libro = libro;           // id del libro que lee
        this.genero = genero;
        this.modalidad = modalidad;   // "presencial" | "en línea"
        this.ciudad = ciudad;
        this.lugar = lugar;
        this.diaSemana = diaSemana;   // 0 = domingo … 6 = sábado (como Date.getDay())
        this.hora = hora;             // "18:30"
        this.miembros = miembros;     // miembros sin contar al usuario
        this.plazas = plazas;
        this.descripcion = descripcion;
    }

    get esEnLinea() {
        return this.modalidad === "en línea";
    }

    /** Texto de dónde se queda: "En línea" o "Lugar, Ciudad" */
    get donde() {
        return this.esEnLinea ? "En línea" : `${this.lugar}, ${this.ciudad}`;
    }

    /** ¿Este club queda en esta fecha? */
    quedaEl(fecha) {
        return fecha.getDay() === this.diaSemana;
    }

    /** Fecha de la próxima quedada a partir de `desde` (incluido) */
    proximaQuedada(desde = new Date()) {
        const fecha = new Date(desde.getFullYear(), desde.getMonth(), desde.getDate());
        const dias = (this.diaSemana - fecha.getDay() + 7) % 7;
        fecha.setDate(fecha.getDate() + dias);
        return fecha;
    }
}

/** Un mensaje de un hilo de debate. */
class Mensaje {
    constructor(autor, texto) {
        this.autor = autor;
        this.texto = texto;
    }

    get inicial() {
        return this.autor.charAt(0).toUpperCase();
    }
}

/* =========================================================
   Datos de ejemplo
   ========================================================= */

/* LIBROS[id] = Libro */
const LIBROS = Object.fromEntries([
    { id: "orgullo",      titulo: "Orgullo y prejuicio", autor: "Jane Austen",            capitulos: 61,  color: "turquesa-medio" },
    { id: "frankenstein", titulo: "Frankenstein",        autor: "Mary Shelley",           capitulos: 24,  color: "tinta" },
    { id: "regenta",      titulo: "La Regenta",          autor: "Leopoldo Alas «Clarín»", capitulos: 30,  color: "rosa" },
    { id: "dracula",      titulo: "Drácula",             autor: "Bram Stoker",            capitulos: 27,  color: "turquesa-suave" },
    { id: "mujercitas",   titulo: "Mujercitas",          autor: "Louisa May Alcott",      capitulos: 47,  color: "rosa-suave" },
    { id: "niebla",       titulo: "Niebla",              autor: "Miguel de Unamuno",      capitulos: 33,  color: "turquesa-oscuro" },
    { id: "jane",         titulo: "Jane Eyre",           autor: "Charlotte Brontë",       capitulos: 38,  color: "tinta" },
    { id: "cumbres",      titulo: "Cumbres borrascosas", autor: "Emily Brontë",           capitulos: 34,  color: "turquesa-medio" },
    { id: "marianela",    titulo: "Marianela",           autor: "Benito Pérez Galdós",    capitulos: 22,  color: "rosa" },
    { id: "moby",         titulo: "Moby Dick",           autor: "Herman Melville",        capitulos: 135, color: "turquesa-suave" }
].map((datos) => [datos.id, new Libro(datos)]));

/* CLUBES = [Club] */
const CLUBES = [
    { id: "lectoras-martes",    nombre: "Lectoras del martes",   libro: "orgullo",      genero: "Clásicos",        modalidad: "presencial", ciudad: "Madrid",    lugar: "Biblioteca municipal · Sala 2", diaSemana: 2, hora: "18:30", miembros: 12, plazas: 15, descripcion: "Un capítulo largo de charla cada martes, con té y sin prisas." },
    { id: "noches-terror",      nombre: "Noches de terror",      libro: "frankenstein", genero: "Terror",          modalidad: "en línea",   ciudad: "En línea",  lugar: "Videollamada",                  diaSemana: 4, hora: "20:00", miembros: 9,  plazas: 20, descripcion: "Clásicos del miedo para leer con la luz encendida." },
    { id: "clasicos-sin-prisa", nombre: "Clásicos sin prisa",    libro: "regenta",      genero: "Novela española", modalidad: "presencial", ciudad: "Oviedo",    lugar: "Café Lumière",                  diaSemana: 6, hora: "11:00", miembros: 7,  plazas: 10, descripcion: "Novelas gordas, a trozos pequeños y con café." },
    { id: "colmillos-cafe",     nombre: "Colmillos y café",      libro: "dracula",      genero: "Terror",          modalidad: "en línea",   ciudad: "En línea",  lugar: "Videollamada",                  diaSemana: 5, hora: "21:00", miembros: 11, plazas: 20, descripcion: "Leemos Drácula siguiendo las fechas de los diarios." },
    { id: "club-march",         nombre: "Club de las March",     libro: "mujercitas",   genero: "Clásicos",        modalidad: "presencial", ciudad: "Valencia",  lugar: "Biblioteca de Ruzafa",          diaSemana: 0, hora: "17:00", miembros: 8,  plazas: 12, descripcion: "Para quien siempre quiso ser Jo (o Beth, sin juzgar)." },
    { id: "letras-98",          nombre: "Letras del 98",         libro: "niebla",       genero: "Novela española", modalidad: "presencial", ciudad: "Salamanca", lugar: "Casa de Cultura · Sala 1",      diaSemana: 3, hora: "19:00", miembros: 6,  plazas: 10, descripcion: "Unamuno, Baroja y compañía en la ciudad de Unamuno." },
    { id: "hermanas-bronte",    nombre: "Hermanas Brontë",       libro: "jane",         genero: "Clásicos",        modalidad: "en línea",   ciudad: "En línea",  lugar: "Videollamada",                  diaSemana: 1, hora: "19:30", miembros: 14, plazas: 20, descripcion: "Un club para leer a las tres hermanas, una por una." },
    { id: "viento-paramos",     nombre: "Viento en los páramos", libro: "cumbres",      genero: "Clásicos",        modalidad: "presencial", ciudad: "Sevilla",   lugar: "Librería La Costurera",         diaSemana: 4, hora: "19:00", miembros: 10, plazas: 12, descripcion: "Pasiones a lo grande, comentadas con calma." },
    { id: "galdosianos",        nombre: "Galdosianos",           libro: "marianela",    genero: "Novela española", modalidad: "presencial", ciudad: "Madrid",    lugar: "Biblioteca municipal · Sala 2", diaSemana: 4, hora: "18:00", miembros: 5,  plazas: 10, descripcion: "Todo Galdós, novela a novela. Empezamos por la corta." },
    { id: "pequod",             nombre: "A bordo del Pequod",    libro: "moby",         genero: "Aventuras",       modalidad: "en línea",   ciudad: "En línea",  lugar: "Videollamada",                  diaSemana: 6, hora: "12:00", miembros: 8,  plazas: 15, descripcion: "135 capítulos, una ballena y mucha paciencia." }
].map((datos) => new Club(datos));

/* MENSAJES[libro][capitulo] = [Mensaje] */
const MENSAJES = {
    orgullo: {
        10: [
            new Mensaje("Aurora", "Lady Catherine es un personaje maravilloso de odiar."),
            new Mensaje("Javier", "Y el señor Collins, de traca.")
        ],
        11: [
            new Mensaje("Marta", "Ojo a la primera declaración de Darcy…"),
            new Mensaje("Aurora", "La respuesta de Elizabeth es de aplaudir.")
        ],
        12: [
            new Mensaje("Marta", "La carta de Darcy lo cambia todo. ¿Alguien más ha vuelto a leer la primera parte?"),
            new Mensaje("Javier", "Yo sí. Elizabeth se precipita, pero él tampoco se explica nada bien."),
            new Mensaje("Aurora", "Propongo que lo hablemos el martes, que da para rato.")
        ],
        13: [
            new Mensaje("Marta", "«Hasta este momento no me conocía a mí misma». Qué capítulo.")
        ]
    },
    frankenstein: {
        1: [new Mensaje("Íñigo", "Me encanta que empiece con cartas desde el Ártico.")],
        4: [
            new Mensaje("Lucía", "Víctor huye de su criatura nada más crearla. Empezamos bien."),
            new Mensaje("Íñigo", "Para mí es el capítulo clave: el problema no es el monstruo.")
        ],
        5: [new Mensaje("Sara", "La descripción de la noche de la creación da escalofríos.")]
    },
    niebla: {
        31: [
            new Mensaje("Pablo", "¡Augusto discutiendo con el propio Unamuno! No me lo esperaba."),
            new Mensaje("Marta", "Es de los capítulos más modernos que he leído de la época.")
        ]
    },
    marianela: {
        22: [new Mensaje("Aurora", "Lloré. No tengo nada más que añadir.")]
    }
};

/* Estado con el que empieza un usuario nuevo */
const ESTADO_INICIAL = {
    // capítulo por el que va en cada libro (0 = pendiente, sin empezar)
    progreso: { orgullo: 12, frankenstein: 5, niebla: 33, marianela: 22, jane: 0, dracula: 0 },
    misClubes: ["lectoras-martes", "noches-terror"],
    mensajes: {} // mensajes escritos por el usuario: { "orgullo-12": [{ autor, texto }] }
};
