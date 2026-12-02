/* =========================================================
   Entrelíneas · app.js
   Interfaz: todo lo que lee o cambia el HTML y responde a
   eventos. Cada página tiene su función iniciar…() y se elige
   con el atributo data-pagina del <body>.
   Necesita tipos.js y motor.js cargados antes.
   ========================================================= */
"use strict";

const PAGINAS = {
    inicio: iniciarInicio,
    clubes: iniciarClubes,
    calendario: iniciarCalendario,
    lecturas: iniciarLecturas,
    debates: iniciarDebates
};

document.addEventListener("DOMContentLoaded", () => {
    iniciarMenuMovil();
    const iniciarPagina = PAGINAS[document.body.dataset.pagina];
    if (iniciarPagina) iniciarPagina();
});

/* =========================================================
   COMÚN A TODAS LAS PÁGINAS
   ========================================================= */

/* ---------- Menú hamburguesa (móvil) ---------- */
function iniciarMenuMovil() {
    const boton = document.getElementById("botonMenu");
    const menu = document.getElementById("menuPrincipal");
    if (!boton || !menu) return;

    const cerrar = () => {
        menu.classList.remove("abierto");
        boton.setAttribute("aria-expanded", "false");
        boton.setAttribute("aria-label", "Abrir menú");
    };

    boton.addEventListener("click", () => {
        const abierto = menu.classList.toggle("abierto");
        boton.setAttribute("aria-expanded", String(abierto));
        boton.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
    });

    menu.querySelectorAll("a").forEach((enlace) => enlace.addEventListener("click", cerrar));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
}

/* ---------- Aviso flotante de confirmación ---------- */
let temporizadorAviso;
function mostrarAviso(texto) {
    const aviso = document.getElementById("avisoVivo");
    if (!aviso) return;
    aviso.textContent = texto;
    aviso.classList.add("visible");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => aviso.classList.remove("visible"), 2800);
}

/* ---------- Pequeña animación de «no se puede» ---------- */
function sacudir(elemento) {
    elemento.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-4px)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }],
        { duration: 250 }
    );
}

/* ---------- Crea el HTML de un mensaje de debate ---------- */
function crearMensaje(mensaje, cap) {
    const elemento = document.createElement("div");
    elemento.className = "mensaje";

    const avatar = document.createElement("span");
    avatar.className = `avatar ${colorAvatar(mensaje.autor)}`;
    avatar.textContent = mensaje.autor.charAt(0).toUpperCase();

    const cuerpo = document.createElement("div");
    const cabecera = document.createElement("p");
    cabecera.className = "mensaje__autor";
    const nombre = document.createElement("strong");
    nombre.textContent = mensaje.autor;
    cabecera.append(nombre, `  ·  capítulo ${cap}`);

    const parrafo = document.createElement("p");
    parrafo.className = "mensaje__texto";
    parrafo.textContent = mensaje.texto;

    cuerpo.append(cabecera, parrafo);
    elemento.append(avatar, cuerpo);
    return elemento;
}

/* =========================================================
   PÁGINA DE INICIO
   ========================================================= */
function iniciarInicio() {
    iniciarEtiquetasAnimo();
    iniciarEstanteria();
    iniciarHiloEjemplo();
    iniciarBarrasVotacion();
}

/* ---------- Etiquetas «¿Qué te apetece leer ahora?» (selección única) ---------- */
function iniciarEtiquetasAnimo() {
    const etiquetas = document.querySelectorAll(".etiquetas-animo .etiqueta");
    etiquetas.forEach((etiqueta) => {
        etiqueta.addEventListener("click", () => {
            etiquetas.forEach((e) => e.setAttribute("aria-pressed", "false"));
            etiqueta.setAttribute("aria-pressed", "true");
        });
    });
}

/* ---------- Estantería: al pulsar un lomo se muestra su club ---------- */
function iniciarEstanteria() {
    const lomos = document.querySelectorAll(".lomo[data-libro]");
    const tarjeta = document.getElementById("libroElegido");
    if (!tarjeta) return;

    const campos = {
        titulo: document.getElementById("elegidoTitulo"),
        autor: document.getElementById("elegidoAutor"),
        club: document.getElementById("elegidoClub"),
        lectores: document.getElementById("elegidoLectores"),
        quedada: document.getElementById("elegidoQuedada"),
        boton: document.getElementById("elegidoBoton")
    };

    lomos.forEach((lomo) => {
        lomo.addEventListener("click", () => {
            const libro = LIBROS[lomo.dataset.libro];
            const club = buscarClubPorLibro(lomo.dataset.libro);
            if (!libro || !club) return;

            lomos.forEach((l) => l.setAttribute("aria-pressed", "false"));
            lomo.setAttribute("aria-pressed", "true");

            campos.titulo.textContent = libro.titulo;
            campos.autor.textContent = libro.autor;
            campos.club.textContent = club.nombre;
            campos.lectores.textContent = `${club.miembros} personas`;
            campos.quedada.textContent = `${DIAS_SEMANA[club.diaSemana]}, ${club.hora} · ${club.esEnLinea ? "en línea" : club.ciudad}`;
            campos.boton.href = `clubes.html#${club.id}`;

            // En móvil la tarjeta está oculta hasta que se toca un lomo
            tarjeta.classList.add("visible");
        });
    });
}

/* ---------- Hilo de ejemplo: cambiar de capítulo y enviar ---------- */
function iniciarHiloEjemplo() {
    const botones = document.querySelectorAll(".hilo__capitulos .capitulo");
    const contenedor = document.getElementById("hiloMensajes");
    const form = document.getElementById("formResponder");
    const campo = document.getElementById("campoRespuesta");
    if (!contenedor) return;

    // Guardamos el hilo original (capítulo 12) tal y como viene en el HTML
    const hiloOriginal = contenedor.innerHTML;

    botones.forEach((boton) => {
        boton.addEventListener("click", () => {
            if (boton.getAttribute("aria-disabled") === "true") {
                sacudir(boton);
                return;
            }
            botones.forEach((b) => b.setAttribute("aria-selected", "false"));
            boton.setAttribute("aria-selected", "true");

            const cap = boton.dataset.cap;
            if (cap === "12") {
                contenedor.innerHTML = hiloOriginal;
            } else {
                contenedor.replaceChildren(...(MENSAJES.orgullo[cap] || []).map((m) => crearMensaje(m, cap)));
            }
            if (campo) campo.placeholder = `Escribe en el hilo del capítulo ${cap}…`;
        });
    });

    // Es solo un ejemplo: el mensaje se añade a la página pero no se guarda
    if (form && campo) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const texto = campo.value.trim();
            if (!texto) {
                campo.focus();
                return;
            }
            const activo = document.querySelector('.capitulo[aria-selected="true"]');
            contenedor.append(crearMensaje(new Mensaje("Tú", texto), activo ? activo.dataset.cap : "12"));
            campo.value = "";
        });
    }
}

/* ---------- Panel de votación: las barras crecen al verse ---------- */
function iniciarBarrasVotacion() {
    const barras = document.querySelectorAll(".barra__relleno");
    if (!barras.length) return;

    // Guardamos el ancho final y empezamos desde 0
    barras.forEach((barra) => {
        barra.dataset.ancho = barra.style.width;
        barra.style.width = "0";
    });

    const mostrar = () => barras.forEach((b) => { b.style.width = b.dataset.ancho; });

    if (!("IntersectionObserver" in window)) {
        mostrar();
        return;
    }

    const observador = new IntersectionObserver((entradas) => {
        if (entradas.some((e) => e.isIntersecting)) {
            mostrar();
            observador.disconnect();
        }
    }, { threshold: 0.3 });

    observador.observe(barras[0].closest(".panel-votacion"));
}

/* =========================================================
   PÁGINA DE CLUBES
   ========================================================= */
function iniciarClubes() {
    const estado = leerEstado();
    const filtros = { texto: "", ciudad: "", modalidad: "", genero: "" };

    const rejilla = document.getElementById("rejillaClubes");
    const info = document.getElementById("resultadosInfo");
    const sinResultados = document.getElementById("sinResultados");
    const buscador = document.getElementById("buscador");
    const selectorCiudad = document.getElementById("filtroCiudad");
    const chipsModalidad = document.getElementById("filtroModalidad");
    const chipsGenero = document.getElementById("filtroGenero");

    /* ---- Opciones de los filtros sacadas de los datos ---- */
    ciudadesPresenciales().forEach((ciudad) => selectorCiudad.add(new Option(ciudad, ciudad)));

    chipsGenero.innerHTML = ['<button type="button" class="chip" data-valor="" aria-pressed="true">Todos</button>']
        .concat(generosDeClubes().map((g) => `<button type="button" class="chip" data-valor="${g}" aria-pressed="false">${g}</button>`))
        .join("");

    /* ---- Eventos de los filtros ---- */
    buscador.addEventListener("input", () => {
        filtros.texto = buscador.value;
        pintar();
    });

    selectorCiudad.addEventListener("change", () => {
        filtros.ciudad = selectorCiudad.value;
        // Si eliges una ciudad, lo lógico es ver los presenciales
        if (filtros.ciudad) marcarChip(chipsModalidad, "presencial");
        pintar();
    });

    chipsModalidad.addEventListener("click", (e) => {
        const chip = e.target.closest(".chip");
        if (!chip) return;
        marcarChip(chipsModalidad, chip.dataset.valor);
        if (filtros.modalidad === "en línea") {
            filtros.ciudad = "";
            selectorCiudad.value = "";
        }
        pintar();
    });

    chipsGenero.addEventListener("click", (e) => {
        const chip = e.target.closest(".chip");
        if (!chip) return;
        marcarChip(chipsGenero, chip.dataset.valor);
        pintar();
    });

    document.getElementById("filtros").addEventListener("submit", (e) => e.preventDefault());

    document.getElementById("limpiarFiltros").addEventListener("click", () => {
        buscador.value = "";
        selectorCiudad.value = "";
        Object.assign(filtros, { texto: "", ciudad: "" });
        marcarChip(chipsModalidad, "");
        marcarChip(chipsGenero, "");
        pintar();
    });

    function marcarChip(grupo, valor) {
        grupo.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.valor === valor)));
        if (grupo === chipsModalidad) filtros.modalidad = valor;
        else filtros.genero = valor;
    }

    /* ---- Unirse / salir de un club (delegación de eventos) ---- */
    rejilla.addEventListener("click", (e) => {
        const boton = e.target.closest("[data-unirse]");
        if (!boton) return;

        const club = buscarClub(boton.dataset.unirse);
        if (alternarMiembro(estado, club.id)) {
            mostrarAviso(`Ya formas parte de ${club.nombre}. Sus quedadas están en tu calendario.`);
        } else {
            mostrarAviso(`Has salido de ${club.nombre}.`);
        }
        pintar();
    });

    /* ---- Pintar la rejilla ---- */
    function pintar() {
        const visibles = filtrarClubes(filtros);
        rejilla.innerHTML = visibles.map(tarjetaClub).join("");
        sinResultados.hidden = visibles.length > 0;
        info.textContent = visibles.length === 1 ? "1 club" : `${visibles.length} clubes`;
    }

    function tarjetaClub(club) {
        const libro = LIBROS[club.libro];
        const miembro = esMiembro(estado, club.id);
        const miembros = miembrosDe(club, estado);
        const porcentaje = Math.min(100, Math.round((miembros / club.plazas) * 100));
        const lleno = miembros >= club.plazas && !miembro;

        return `
        <article class="club-tarjeta" id="${club.id}">
            <div class="club-tarjeta__portada" aria-hidden="true">
                <span class="lomo lomo--mini lomo--sin-texto lomo--rosa" style="--alto: 70px; --ancho: 16px"></span>
                <span class="lomo lomo--mini lomo--${libro.color}" style="--alto: 104px; --ancho: 34px">${escaparHTML(libro.titulo)}</span>
                <span class="lomo lomo--mini lomo--sin-texto lomo--turquesa-oscuro" style="--alto: 84px; --ancho: 20px"></span>
                <div class="club-tarjeta__etiquetas">
                    ${miembro ? '<span class="pastilla pastilla--rosa">Tu club</span>' : ""}
                    <span class="pastilla">${club.genero}</span>
                </div>
            </div>
            <div class="club-tarjeta__cuerpo">
                <h2 class="club-tarjeta__nombre">${escaparHTML(club.nombre)}</h2>
                <p class="club-tarjeta__libro">Leyendo <strong>${escaparHTML(libro.titulo)}</strong> · ${escaparHTML(libro.autor)}</p>
                <p>${escaparHTML(club.descripcion)}</p>
                <dl class="club-tarjeta__datos">
                    <div><dt>Dónde</dt><dd>${escaparHTML(club.donde)}</dd></div>
                    <div><dt>Cuándo</dt><dd>${DIAS_SEMANA[club.diaSemana]}s, ${club.hora}</dd></div>
                    <div><dt>Próxima</dt><dd>${formatearFecha(club.proximaQuedada())}</dd></div>
                </dl>
                <div class="club-tarjeta__plazas">
                    <span>${miembros} de ${club.plazas} plazas ocupadas</span>
                    <div class="barra" role="presentation"><div class="barra__relleno turquesa-medio" style="width: ${porcentaje}%"></div></div>
                </div>
                <div class="club-tarjeta__pie">
                    ${miembro
                        ? `<button type="button" class="boton boton--mediano boton--secundario w-100" data-unirse="${club.id}" aria-label="Salir de ${escaparHTML(club.nombre)}">Eres miembro ✓ · Salir</button>`
                        : `<button type="button" class="boton boton--mediano w-100" data-unirse="${club.id}" ${lleno ? "disabled" : ""}>${lleno ? "Club completo" : "Unirme al club"}</button>`}
                </div>
            </div>
        </article>`;
    }

    pintar();
    destacarDesdeEnlace();

    /* Si se llega con clubes.html#id-del-club, se resalta esa tarjeta */
    function destacarDesdeEnlace() {
        const id = decodeURIComponent(location.hash.slice(1));
        const tarjeta = id && document.getElementById(id);
        if (!tarjeta) return;
        tarjeta.classList.add("club-tarjeta--destacada");
        tarjeta.scrollIntoView({ block: "center" });
        setTimeout(() => tarjeta.classList.remove("club-tarjeta--destacada"), 3000);
    }
}

/* =========================================================
   PÁGINA DE CALENDARIO
   ========================================================= */
function iniciarCalendario() {
    const estado = leerEstado();
    const hoy = soloFecha(new Date());

    let mesVisible = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
    let diaSeleccionado = hoy;

    const titulo = document.getElementById("tituloMes");
    const dias = document.getElementById("diasCalendario");
    const soloMios = document.getElementById("soloMisClubes");
    const tituloAgenda = document.getElementById("tituloAgenda");
    const listaAgenda = document.getElementById("listaAgenda");
    const agendaVacia = document.getElementById("agendaVacia");

    document.getElementById("mesAnterior").addEventListener("click", () => cambiarMes(-1));
    document.getElementById("mesSiguiente").addEventListener("click", () => cambiarMes(1));
    document.getElementById("botonHoy").addEventListener("click", () => {
        mesVisible = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
        diaSeleccionado = hoy;
        pintar();
    });
    soloMios.addEventListener("change", pintar);

    dias.addEventListener("click", (e) => {
        const boton = e.target.closest("[data-dia]");
        if (!boton) return;
        diaSeleccionado = new Date(mesVisible.getFullYear(), mesVisible.getMonth(), Number(boton.dataset.dia));
        pintar();
        if (window.matchMedia("(max-width: 991.98px)").matches) {
            document.querySelector(".agenda").scrollIntoView({ behavior: "smooth", block: "start" });
        }
    });

    function cambiarMes(salto) {
        mesVisible = new Date(mesVisible.getFullYear(), mesVisible.getMonth() + salto, 1);
        // Seleccionamos hoy si es este mes; si no, el día 1
        diaSeleccionado = mismoMes(hoy, mesVisible) ? hoy : new Date(mesVisible);
        pintar();
    }

    function pintar() {
        pintarMes();
        pintarAgenda();
    }

    function pintarMes() {
        const anio = mesVisible.getFullYear();
        const mes = mesVisible.getMonth();
        titulo.textContent = `${capitalizar(MESES[mes])} ${anio}`;

        const diasEnMes = new Date(anio, mes + 1, 0).getDate();
        const huecos = (new Date(anio, mes, 1).getDay() + 6) % 7; // la semana empieza en lunes

        let html = '<span class="dia dia--vacio" aria-hidden="true"></span>'.repeat(huecos);

        for (let d = 1; d <= diasEnMes; d++) {
            const fecha = new Date(anio, mes, d);
            const quedadas = quedadasDe(fecha, estado, soloMios.checked);
            const clases = ["dia"];
            if (fecha.getTime() === hoy.getTime()) clases.push("dia--hoy");
            if (fecha < hoy) clases.push("dia--pasado");

            const seleccionado = fecha.getTime() === diaSeleccionado.getTime();
            const etiqueta = `${d} de ${MESES[mes]}, ${quedadas.length === 0 ? "sin quedadas" : quedadas.length === 1 ? "1 quedada" : `${quedadas.length} quedadas`}`;

            const pastillas = quedadas.slice(0, 2).map((c) =>
                `<span class="dia__evento color--${LIBROS[c.libro].color}">${c.hora} ${escaparHTML(c.nombre)}</span>`).join("");
            const mas = quedadas.length > 2 ? `<span class="dia__mas">+${quedadas.length - 2} más</span>` : "";
            const puntos = quedadas.map((c) => `<span class="punto color--${LIBROS[c.libro].color}"></span>`).join("");

            html += `
                <button type="button" class="${clases.join(" ")}" data-dia="${d}" aria-pressed="${seleccionado}" aria-label="${etiqueta}">
                    <span class="dia__numero">${d}</span>
                    ${pastillas}${mas}
                    <span class="dia__puntos">${puntos}</span>
                </button>`;
        }
        dias.innerHTML = html;
    }

    function pintarAgenda() {
        const quedadas = quedadasDe(diaSeleccionado, estado, soloMios.checked);
        const esHoy = diaSeleccionado.getTime() === hoy.getTime();
        tituloAgenda.textContent = (esHoy ? "Hoy, " : "") + formatearFecha(diaSeleccionado);

        agendaVacia.hidden = quedadas.length > 0;
        listaAgenda.innerHTML = quedadas.map((club) => `
            <li class="entrada entrada--lista">
                <div class="entrada__resguardo">
                    <span class="antetitulo-mini">${DIAS_SEMANA[club.diaSemana].slice(0, 3)}</span>
                    <span class="entrada__hora">${club.hora}</span>
                </div>
                <div class="entrada__datos">
                    <a href="clubes.html#${club.id}" class="entrada__club">${escaparHTML(club.nombre)}</a>
                    <span class="texto-pequeno secundario">${escaparHTML(club.donde)}</span>
                    <span class="texto-pequeno enlace-turquesa fw-semibold">${escaparHTML(LIBROS[club.libro].titulo)}</span>
                </div>
            </li>`).join("");

        agendaVacia.textContent = !quedadas.length && soloMios.checked
            ? "Tus clubes no quedan este día. Desactiva «Solo mis clubes» para ver el resto."
            : "Este día no hay quedadas. ¡Día de leer a tu aire!";
    }

    pintar();
}

/* =========================================================
   PÁGINA DE LECTURAS
   ========================================================= */
function iniciarLecturas() {
    const estado = leerEstado();
    let pestanaActiva = ["leyendo", "pendiente", "terminado"].includes(location.hash.slice(1))
        ? location.hash.slice(1)
        : "leyendo";

    const lista = document.getElementById("listaLecturas");
    const vacio = document.getElementById("lecturasVacias");
    const textoVacio = document.getElementById("textoVacio");
    const pestanas = document.querySelectorAll(".pestana");
    const selectorLibro = document.getElementById("selectorLibro");

    const TEXTOS_VACIOS = {
        leyendo: "No estás leyendo nada ahora mismo. Empieza uno de tus pendientes o únete a un club.",
        pendiente: "No tienes libros pendientes. Añade uno abajo o busca un club nuevo.",
        terminado: "Aún no has terminado ningún libro. ¡Todo llegará!"
    };

    /* ---- Pestañas ---- */
    pestanas.forEach((pestana) => {
        pestana.addEventListener("click", () => {
            pestanaActiva = pestana.dataset.estado;
            history.replaceState(null, "", `#${pestanaActiva}`);
            pintar();
        });
    });

    // Flechas izquierda/derecha para moverse entre pestañas (patrón ARIA tabs)
    document.querySelector(".pestanas").addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const orden = [...pestanas];
        const actual = orden.findIndex((p) => p.dataset.estado === pestanaActiva);
        const siguiente = orden[(actual + (e.key === "ArrowRight" ? 1 : orden.length - 1)) % orden.length];
        siguiente.click();
        siguiente.focus();
    });

    /* ---- Botones de cada lectura (delegación) ---- */
    lista.addEventListener("click", (e) => {
        const boton = e.target.closest("[data-accion]");
        if (!boton) return;

        const id = boton.dataset.libro;
        const libro = LIBROS[id];

        switch (boton.dataset.accion) {
            case "avanzar": {
                const cap = avanzarCapitulo(estado, id);
                mostrarAviso(cap === libro.capitulos
                    ? `¡Has terminado ${libro.titulo}! Lo tienes en «Terminados».`
                    : `Capítulo ${cap} leído. Su debate ya está abierto.`);
                break;
            }
            case "retroceder":
                retrocederCapitulo(estado, id);
                break;
            case "quitar":
                quitarLectura(estado, id);
                mostrarAviso(`${libro.titulo} ya no está en tus lecturas.`);
                break;
            case "releer":
                releerLibro(estado, id);
                mostrarAviso(`${libro.titulo} vuelve a tus pendientes.`);
                break;
        }
        pintar();

        // Mantener el foco en el mismo botón si sigue existiendo
        const mismo = lista.querySelector(`[data-accion="${boton.dataset.accion}"][data-libro="${id}"]`);
        if (mismo) mismo.focus();
    });

    /* ---- Añadir un libro a pendientes ---- */
    document.getElementById("formAnadir").addEventListener("submit", (e) => {
        e.preventDefault();
        const id = selectorLibro.value;
        if (!id) return;
        anadirPendiente(estado, id);
        pestanaActiva = "pendiente";
        mostrarAviso(`${LIBROS[id].titulo} añadido a pendientes.`);
        pintar();
    });

    /* ---- Pintar ---- */
    function pintar() {
        const grupos = librosPorEstado(estado);

        // Resumen
        document.getElementById("totalLeyendo").textContent = grupos.leyendo.length;
        document.getElementById("totalTerminados").textContent = grupos.terminado.length;
        document.getElementById("totalCapitulos").textContent = capitulosLeidos(estado);

        // Pestañas
        pestanas.forEach((p) => {
            const activa = p.dataset.estado === pestanaActiva;
            p.setAttribute("aria-selected", String(activa));
            p.tabIndex = activa ? 0 : -1;
            p.querySelector(".pestana__contador").textContent = grupos[p.dataset.estado].length;
        });
        lista.setAttribute("aria-labelledby", `pestana-${pestanaActiva}`);

        // Lista
        const visibles = grupos[pestanaActiva];
        lista.innerHTML = visibles.map(tarjetaLectura).join("");
        vacio.hidden = visibles.length > 0;
        textoVacio.textContent = TEXTOS_VACIOS[pestanaActiva];

        // Libros que se pueden añadir
        const disponibles = librosDisponibles(estado);
        selectorLibro.innerHTML = disponibles.length
            ? disponibles.map((id) => `<option value="${id}">${LIBROS[id].titulo} · ${LIBROS[id].autor}</option>`).join("")
            : '<option value="">Ya tienes todos los libros</option>';
        selectorLibro.disabled = !disponibles.length;
    }

    function tarjetaLectura(id) {
        const libro = LIBROS[id];
        const cap = estado.progreso[id];
        const estadoLibro = estadoLectura(id, estado);
        const club = buscarClubPorLibro(id);
        const porcentaje = Math.round((cap / libro.capitulos) * 100);
        const titulo = escaparHTML(libro.titulo);

        let acciones;
        if (estadoLibro === "terminado") {
            acciones = `
                <a href="debates.html?libro=${id}" class="boton boton--mediano">Ver debates</a>
                <button type="button" class="boton-texto" data-accion="releer" data-libro="${id}">Volver a leerlo</button>`;
        } else if (estadoLibro === "pendiente") {
            acciones = `
                <button type="button" class="boton boton--mediano" data-accion="avanzar" data-libro="${id}">Empezar: he leído el cap. 1</button>
                <button type="button" class="boton-texto" data-accion="quitar" data-libro="${id}">Quitar de mis lecturas</button>`;
        } else {
            acciones = `
                <div class="controles-capitulo">
                    <button type="button" class="boton-icono" data-accion="retroceder" data-libro="${id}" aria-label="Desmarcar el capítulo ${cap} de ${titulo}">−</button>
                    <button type="button" class="boton boton--mediano" data-accion="avanzar" data-libro="${id}">He leído el cap. ${cap + 1}</button>
                </div>
                <a href="debates.html?libro=${id}&amp;cap=${cap}" class="enlace-debate">Ir al debate del cap. ${cap} →</a>`;
        }

        return `
        <article class="lectura">
            <span class="lomo lomo--mini lomo--${libro.color}" style="--alto: 110px; --ancho: 34px" aria-hidden="true">${titulo}</span>
            <div>
                <h2 class="lectura__titulo">${titulo}</h2>
                <p class="lectura__meta">${escaparHTML(libro.autor)}${club ? ` · <a href="clubes.html#${club.id}" class="enlace-turquesa">${escaparHTML(club.nombre)}</a>` : ""}</p>
                <div class="lectura__progreso">
                    <div class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="${libro.capitulos}" aria-valuenow="${cap}" aria-label="Progreso de ${titulo}">
                        <div class="barra__relleno ${estadoLibro === "terminado" ? "turquesa-medio" : "rosa-acento"}" style="width: ${porcentaje}%"></div>
                    </div>
                    <span class="lectura__cifra">${cap} / ${libro.capitulos}</span>
                </div>
            </div>
            <div class="lectura__acciones">${acciones}</div>
        </article>`;
    }

    pintar();
}

/* =========================================================
   PÁGINA DE DEBATES
   URL admite ?libro=orgullo&cap=12
   ========================================================= */
function iniciarDebates() {
    const estado = leerEstado();

    const listaLibros = document.getElementById("listaLibros");
    const listaCapitulos = document.getElementById("listaCapitulos");
    const mensajes = document.getElementById("hiloMensajes");
    const titulo = document.getElementById("hiloTitulo");
    const meta = document.getElementById("hiloMeta");
    const avisoCerrado = document.getElementById("avisoCerrado");
    const textoCerrado = document.getElementById("textoCerrado");
    const form = document.getElementById("formResponder");
    const campo = document.getElementById("campoRespuesta");

    const disponibles = librosConDebate(estado);

    if (!disponibles.length) {
        document.getElementById("hilo").innerHTML = `
            <div class="vacio">
                <p>Todavía no has marcado ningún capítulo como leído, así que no hay debates abiertos para ti.</p>
                <a href="lecturas.html" class="boton boton--mediano">Ir a mis lecturas</a>
            </div>`;
        listaLibros.innerHTML = "";
        return;
    }

    /* ---- Estado inicial desde la URL ---- */
    const parametros = new URLSearchParams(location.search);
    let libroActual = disponibles.includes(parametros.get("libro")) ? parametros.get("libro") : disponibles[0];
    const capPedido = Number(parametros.get("cap"));
    let capActual = capituloAbierto(estado, libroActual, capPedido) ? capPedido : estado.progreso[libroActual];

    /* ---- Eventos ---- */
    listaLibros.addEventListener("click", (e) => {
        const boton = e.target.closest("[data-libro]");
        if (!boton) return;
        libroActual = boton.dataset.libro;
        capActual = estado.progreso[libroActual];
        pintar();
    });

    listaCapitulos.addEventListener("click", (e) => {
        const boton = e.target.closest("[data-cap]");
        if (!boton) return;
        if (boton.getAttribute("aria-disabled") === "true") {
            sacudir(boton);
            mostrarAviso(`El capítulo ${boton.dataset.cap} se abrirá cuando lo marques como leído.`);
            return;
        }
        capActual = Number(boton.dataset.cap);
        pintar();
    });

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const texto = campo.value.trim();
        if (!texto) {
            campo.focus();
            return;
        }
        publicarMensaje(estado, libroActual, capActual, texto);
        campo.value = "";
        pintarMensajes();
        mensajes.lastElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });

    /* ---- Pintar ---- */
    function pintar() {
        history.replaceState(null, "", `?libro=${libroActual}&cap=${capActual}`);
        pintarLibros();
        pintarCabecera();
        pintarCapitulos();
        pintarMensajes();
    }

    function pintarLibros() {
        listaLibros.innerHTML = disponibles.map((id) => {
            const libro = LIBROS[id];
            const terminado = estadoLectura(id, estado) === "terminado";
            return `
            <li>
                <button type="button" class="libro-boton" data-libro="${id}" aria-current="${id === libroActual}">
                    <span class="lomo lomo--mini lomo--sin-texto lomo--${libro.color}" style="--alto: 52px; --ancho: 16px" aria-hidden="true"></span>
                    <span>
                        <span class="libro-boton__titulo">${escaparHTML(libro.titulo)}</span>
                        <span class="libro-boton__meta">${terminado ? "Terminado" : `Cap. ${estado.progreso[id]} de ${libro.capitulos}`}</span>
                    </span>
                </button>
            </li>`;
        }).join("");
    }

    function pintarCabecera() {
        const libro = LIBROS[libroActual];
        const leidos = estado.progreso[libroActual];
        titulo.textContent = libro.titulo;
        meta.textContent = leidos >= libro.capitulos
            ? `${libro.autor} · Lo has terminado: todos los hilos abiertos`
            : `${libro.autor} · Vas por el capítulo ${leidos} de ${libro.capitulos}`;

        avisoCerrado.hidden = leidos >= libro.capitulos;
        textoCerrado.innerHTML = `El hilo del capítulo ${leidos + 1} se abrirá cuando <a href="lecturas.html">marques que lo has leído</a>.`;
        campo.placeholder = `Escribe en el hilo del capítulo ${capActual}…`;
    }

    function pintarCapitulos() {
        const libro = LIBROS[libroActual];
        let html = "";
        for (let cap = 1; cap <= libro.capitulos; cap++) {
            const cerrado = !capituloAbierto(estado, libroActual, cap);
            const total = mensajesDe(estado, libroActual, cap).length;
            html += `<button type="button" class="capitulo${cerrado ? " capitulo--cerrado" : ""}" role="tab" data-cap="${cap}"
                        aria-selected="${cap === capActual}" ${cerrado ? 'aria-disabled="true"' : ""}
                        aria-label="Capítulo ${cap}${cerrado ? ", cerrado" : `, ${total} mensajes`}">
                        ${cerrado ? '<img src="img/iconos/candado.svg" alt="" width="18" height="18">' : ""}Cap. ${cap}
                    </button>`;
        }
        listaCapitulos.innerHTML = html;

        // Centra el capítulo seleccionado sin mover la página
        const activo = listaCapitulos.querySelector('[aria-selected="true"]');
        if (activo) listaCapitulos.scrollLeft = activo.offsetLeft - listaCapitulos.clientWidth / 2 + activo.offsetWidth / 2;
    }

    function pintarMensajes() {
        const lista = mensajesDe(estado, libroActual, capActual);
        if (!lista.length) {
            mensajes.innerHTML = `<p class="hilo__vacio">Todavía no hay mensajes en el capítulo ${capActual}. ¡Empieza tú la conversación!</p>`;
            return;
        }
        mensajes.replaceChildren(...lista.map((m) => crearMensaje(m, capActual)));
    }

    pintar();
}
