import { db } from "../config/firebase.js";

import {
    collection,
    getDocs,
    deleteDoc,
    updateDoc,
    doc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

import {
    cerrarSesion
} from "../services/sessionService.js";

import {
    validarSesion
} from "../services/authGuard.js";

import {
    renderDashboard,
    initDashboardCharts,
    initDashboardEvents
} from "../views/dashboardView.js";

import {
    renderActividades,
    activarEventosRegistros
} from "../views/actividadesView.js";

import {
    generarZip
} from "../services/zipService.js";

import {
    eliminarImagenCloudinary
} from "../services/cloudinaryService.js";

import {
    exportarActividadesExcel
} from "../services/excelService.js";

import {
    cargarUsuarios
} from "./usuariosController.js";

import {
    cargarPersonal
} from "./personalController.js";

import {
    cargarClientes
} from "./clientesController.js"

import {
    cargarTipoActividad
} from "./tipoActividadController.js"

import {
    cargarEquipos
} from "./equipoController.js";

import {
    cargarMateriales
} from "./materialController.js";

import {

    mostrarCarga,
    ocultarCarga,
    mostrarExito,
    mostrarError,
    confirmarAccion

} from "../views/alertsAdmin.js";

/* ============================= */
/* STATE */
/* ============================= */

let actividades = [];

let usuarios = [];

let sites = [];

let equiposCatalogo = [];

// =============================
// PAGINACIÓN DE ACTIVIDADES
// =============================

const ACTIVIDADES_POR_PAGINA = 20;

let paginaActual = 1;

let actividadesFiltradas = [];

/* ============================= */
/* DOM */
/* ============================= */

const viewContainer =
    document.getElementById("viewContainer");

const menuButtons =
    document.querySelectorAll(".menu-btn");

const btnLogout =
    document.getElementById(
        "btnLogout"
    );

/* ============================= */
/* FIRESTORE */
/* ============================= */

async function cargarDatos() {

    try {

        const snapA =
            await getDocs(
                collection(db, "actividades")
            );

        actividades = snapA.docs
            .map(d => ({
                id: d.id,
                ...d.data()
            }))
            .sort((a, b) => {

                const fechaA =
                    a.createdAt?.seconds || 0;

                const fechaB =
                    b.createdAt?.seconds || 0;

                return fechaB - fechaA;
            });

        console.log(
            "✔ actividades cargadas",
            actividades.length
        );

    } catch (e) {

        console.error(
            "Firestore error:",
            e
        );

        mostrarError(
            "Error cargando actividades"
        );
    }
}

/* ============================= */
/* CARGAR SITES */
/* ============================= */

async function cargarSites() {

    try {

        const snap =
            await getDocs(
                collection(db, "sites")
            );

        sites =
            snap.docs.map(d => ({
                id: d.id,
                ...d.data()
            }));

        console.log(
            "✔ sites cargados",
            sites.length
        );

    } catch (e) {

        console.error(
            "Error cargando sites:",
            e
        );

        mostrarError(
            "Error cargando sites"
        );
    }
}

/* ============================= */
/* CARGAR EQUIPOS */
/* ============================= */

async function cargarEquiposCatalogo() {

    try {

        const snap =
            await getDocs(
                collection(db, "equipos")
            );

        equiposCatalogo =
            snap.docs.map(d => ({
                id: d.id,
                ...d.data()
            }));

    } catch (e) {

        console.error(
            "Error cargando equipos:",
            e
        );

        mostrarError(
            "Error cargando catálogo de equipos"
        );
    }
}

/* ============================= */
/* ACTIVAR EVENTOS EVIDENCIAS */
/* ============================= */

function activarEventosEvidencias() {

    const botones =
        document.querySelectorAll(
            ".btn-evidencias"
        );

    botones.forEach(btn => {

        btn.addEventListener(
            "click",
            () => {

                const urls =
                    JSON.parse(
                        btn.dataset.urls
                    );

                verEvidencias(urls);

            }
        );
    });
}

/* ============================= */
/* ACTIVAR EVENTOS DETALLE */
/* ============================= */

function activarEventosDetalle(){

    const botones =
        document.querySelectorAll(
            ".btn-detalle"
        );


    botones.forEach(btn => {

        btn.addEventListener(
            "click",
            ()=>{

                const id =
                    btn.dataset.id;


                const actividad =
                    actividades.find(
                        a => a.id === id
                    );


                if(actividad){

                    verDetalleActividad(
                        actividad
                    );

                }

            }
        );

    });

}

/* ============================= */
/* ACTUALIZAR TABLA PAGINADA */
/* ============================= */

function actualizarTablaPaginada() {

    const tbody = document.querySelector(
        "#viewContainer tbody"
    );

    const contenedorPaginacion = document.getElementById(
        "paginacionActividades"
    );

    if (!tbody || !contenedorPaginacion) return;

    const totalRegistros = actividadesFiltradas.length;

    const totalPaginas = Math.ceil(
        totalRegistros / ACTIVIDADES_POR_PAGINA
    );

    // Si no hay registros, se mantiene la página lógica en 1.
    if (totalPaginas === 0) {
        paginaActual = 1;
    } else if (paginaActual > totalPaginas) {
        paginaActual = totalPaginas;
    }

    const inicio = (paginaActual - 1) * ACTIVIDADES_POR_PAGINA;

    const fin = inicio + ACTIVIDADES_POR_PAGINA;

    const actividadesPagina = actividadesFiltradas.slice(
        inicio,
        fin
    );

    // Generar las filas de la página actual.
    const html = renderActividades(actividadesPagina);

    const parser = new DOMParser();

    const documento = parser.parseFromString(
        html,
        "text/html"
    );

    const nuevoTbody = documento.querySelector("tbody");

    if (nuevoTbody) {
        tbody.innerHTML = nuevoTbody.innerHTML;
    }

    // Información del total de registros.
    const primerRegistro = totalRegistros === 0
        ? 0
        : inicio + 1;

    const ultimoRegistro = Math.min(
        fin,
        totalRegistros
    );

    contenedorPaginacion.innerHTML = `
        <div class="text-muted small">
            Mostrando ${primerRegistro}–${ultimoRegistro}
            de ${totalRegistros} actividades
        </div>

        <div class="d-flex align-items-center gap-2">

            <button
                type="button"
                id="btnPaginaAnterior"
                class="btn btn-outline-secondary btn-sm"
                ${paginaActual <= 1 ? "disabled" : ""}
            >
                Anterior
            </button>

            <span class="small text-nowrap">
                Página ${paginaActual} de ${Math.max(totalPaginas, 1)}
            </span>

            <button
                type="button"
                id="btnPaginaSiguiente"
                class="btn btn-outline-secondary btn-sm"
                ${
                    totalPaginas === 0 || paginaActual >= totalPaginas
                        ? "disabled"
                        : ""
                }
            >
                Siguiente
            </button>

        </div>
    `;

    // Eventos de paginación.
    const btnAnterior = document.getElementById(
        "btnPaginaAnterior"
    );

    const btnSiguiente = document.getElementById(
        "btnPaginaSiguiente"
    );

    if (btnAnterior) {
        btnAnterior.addEventListener("click", () => {

            if (paginaActual > 1) {
                paginaActual--;

                actualizarTablaPaginada();
            }

        });
    }

    if (btnSiguiente) {
        btnSiguiente.addEventListener("click", () => {

            if (paginaActual < totalPaginas) {
                paginaActual++;

                actualizarTablaPaginada();
            }

        });
    }

    // Reactivar los eventos de las filas visibles.
    activarEventosEvidencias();

    activarEventosDetalle();

    activarEventosRegistros();
}

/* ============================= */
/* FILTRAR ACTIVIDADES */
/* ============================= */

function filtrarActividades() {

    const buscador =
        document.getElementById(
            "buscadorActividad"
        );

    const tbody =
        document.querySelector(
            "tbody"
        );

    if (
        !buscador ||
        !tbody
    ) return;


    /* ============================= */
    /* TEXTO DE BÚSQUEDA */
    /* ============================= */

    const texto =
        buscador.value
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");


    /* ============================= */
    /* BUSQUEDA GLOBAL */
    /* ============================= */

    const filtradas =
        actividades.filter(a => {

            /* ============================= */
            /* CONVERTIR TODA LA ACTIVIDAD A TEXTO */
            /* ============================= */

            const datosBusqueda = [];


            /* ============================= */
            /* FECHA */
            /* ============================= */

            datosBusqueda.push(
                a.fecha || ""
            );


            /* ============================= */
            /* HORARIOS */
            /* ============================= */

            datosBusqueda.push(
                a.horaInicio || "",
                a.horaFin || ""
            );


            /* ============================= */
            /* USUARIO */
            /* ============================= */

            datosBusqueda.push(
                a.usuario || "",
                a.registradoPor?.usuario || "",
                a.registradoPor?.nombre || ""
            );


            /* ============================= */
            /* CLIENTE */
            /* ============================= */

            datosBusqueda.push(
                a.cliente?.seleccionado || "",
                a.cliente?.otro || ""
            );


            /* ============================= */
            /* PROYECTO */
            /* ============================= */

            datosBusqueda.push(
                a.proyecto?.seleccionado || "",
                a.proyecto?.otro || ""
            );


            /* ============================= */
            /* SITE */
            /* ============================= */

            datosBusqueda.push(
                a.site?.nombre || "",
                a.site?.codigo || "",
                a.site?.direccion || ""
            );


            /* ============================= */
            /* DESCRIPCIÓN */
            /* ============================= */

            datosBusqueda.push(
                a.descripcion || ""
            );


            /* ============================= */
            /* ESTADO */
            /* ============================= */

            datosBusqueda.push(
                a.culminado === "si"
                    ? "culminado"
                    : "en proceso"
            );


            /* ============================= */
            /* AVANCE */
            /* ============================= */

            datosBusqueda.push(
                a.avance || ""
            );


            /* ============================= */
            /* PENDIENTES */
            /* ============================= */

            datosBusqueda.push(
                a.pendientes || ""
            );


            /* ============================= */
            /* PERSONAL */
            /* ============================= */

            if (
                Array.isArray(
                    a.personal?.seleccionados
                )
            ) {

                datosBusqueda.push(
                    ...a.personal.seleccionados
                );

            } else if (
                a.personal?.seleccionados
            ) {

                datosBusqueda.push(
                    a.personal.seleccionados
                );
            }


            if (
                a.personal?.otro
            ) {

                datosBusqueda.push(
                    a.personal.otro
                );
            }


            /* ============================= */
            /* ACTIVIDADES / TIPOS */
            /* ============================= */

            if (
                Array.isArray(
                    a.actividades
                )
            ) {

                datosBusqueda.push(
                    ...a.actividades
                );

            } else if (
                a.actividades
            ) {

                datosBusqueda.push(
                    a.actividades
                );
            }


            /* ============================= */
            /* EQUIPOS */
            /* ============================= */

            if (
                Array.isArray(
                    a.equipos
                )
            ) {

                a.equipos.forEach(
                    equipo => {

                        datosBusqueda.push(
                            equipo?.nombre || "",
                            equipo?.partNumber || "",
                            equipo?.serialNumber || "",
                            equipo?.modelo || ""
                        );

                    }
                );

            }


            /* ============================= */
            /* MATERIALES */
            /* ============================= */

            if (
                Array.isArray(
                    a.materiales
                )
            ) {

                a.materiales.forEach(
                    material => {

                        if (
                            typeof material === "string"
                        ) {

                            datosBusqueda.push(
                                material
                            );

                        } else {

                            datosBusqueda.push(
                                material?.nombre || "",
                                material?.cantidad || "",
                                material?.descripcion || ""
                            );

                        }

                    }
                );

            }


            /* ============================= */
            /* BUSQUEDA FINAL */
            /* ============================= */

            const contenido =
                datosBusqueda
                    .filter(
                        valor =>
                            valor !== null &&
                            valor !== undefined
                    )
                    .map(
                        valor =>
                            String(valor)
                                .toLowerCase()
                                .normalize("NFD")
                                .replace(
                                    /[\u0300-\u036f]/g,
                                    ""
                                )
                    )
                    .join(" ");


            return contenido.includes(
                texto
            );

        });


    /* ============================= */
    /* ACTUALIZAR RESULTADOS */
    /* ============================= */

    actividadesFiltradas = filtradas;

    // Cada nueva búsqueda comienza en la primera página.
    paginaActual = 1;

    actualizarTablaPaginada();
}

/* ============================= */
/* ACTIVAR EVENTOS TABLA */
/* ============================= */

function activarEventosTabla() {

    activarEventosEvidencias();

    activarEventosDetalle();

    activarEventosRegistros();

    const buscador =
        document.getElementById(
            "buscadorActividad"
        );


    if (buscador) {

        buscador.removeEventListener(
            "input",
            filtrarActividades
        );

        buscador.addEventListener(
            "input",
            filtrarActividades
        );

    }

    const btnExportar =
        document.getElementById(
            "btnExportarExcel"
        );

    if (btnExportar) {

        btnExportar.addEventListener(
            "click",
            () => {

                if (excelModal && excelInput) {

                    excelInput.value =
                        "actividades";

                    if (excelExportType) {
                        excelExportType.value =
                        "todas";
                    }

                    excelModal.style.display =
                        "flex";

                    excelInput.focus();
                }

            }
        );
    }

}

/* ============================= */
/* RENDER */
/* ============================= */

function render(view) {

    if (!viewContainer) return;

    if (view === "dashboard") {

        viewContainer.innerHTML = renderDashboard(actividades, usuarios);

        initDashboardCharts(actividades);

        initDashboardEvents(actividades);
    }

    if (view === "actividades") {

        cargarSites().then(() => {

            actividadesFiltradas = [...actividades];

            paginaActual = 1;

            const inicio = 0;

            const fin = ACTIVIDADES_POR_PAGINA;

            viewContainer.innerHTML = renderActividades(
                actividadesFiltradas.slice(inicio, fin)
            );

            activarEventosTabla();

            actualizarTablaPaginada();

        });

    }

    if (view === "usuarios") {
        cargarUsuarios();
    }

    if (view === "personal") {
        cargarPersonal();
    }

    if (view === "clientes") {
        cargarClientes();
    }

    if (view === "tipoActividad") {
        cargarTipoActividad();
    }

    if (view === "equipos") {
        cargarEquipos();
    }

    if (view === "materiales") {
        cargarMateriales();
    }

}

/* ============================= */
/* ELIMINAR ACTIVIDAD */
/* ============================= */

async function eliminarActividad(id) {

    const confirmado =
        await confirmarAccion(
            "¿Eliminar actividad?",
            "También se eliminarán las evidencias de Cloudinary"
        );

    if (!confirmado) return;

    try {

        mostrarCarga(
            "Eliminando actividad",
            "Procesando evidencias..."
        );

        const actividad =
            actividades.find(a => a.id === id);

        // =========================
        // NORMALIZAR EVIDENCIAS
        // =========================
        const evidencias =
            Array.isArray(actividad?.evidencias)
                ? actividad.evidencias
                : [];

        // =========================
        // ELIMINAR CLOUDINARY (SAFE)
        // =========================
        const eliminaciones = evidencias
            .filter(img => img && img.public_id)
            .map(img =>
                eliminarImagenCloudinary(img.public_id)
                    .catch(err => {
                        console.warn("Error Cloudinary:", err);
                    })
            );

        await Promise.all(eliminaciones);

        // =========================
        // ELIMINAR FIRESTORE
        // =========================
        await deleteDoc(doc(db, "actividades", id));

        actividades =
            actividades.filter(a => a.id !== id);

        actividadesFiltradas =
            actividadesFiltradas.filter(a => a.id !== id);

        const totalPaginas = Math.ceil(
            actividadesFiltradas.length / ACTIVIDADES_POR_PAGINA
        );

        if (totalPaginas > 0 && paginaActual > totalPaginas) {
            paginaActual = totalPaginas;
        }

        actualizarTablaPaginada();

        ocultarCarga();
        mostrarExito("Actividad eliminada correctamente");

    } catch (e) {

        console.error(e);

        ocultarCarga();
        mostrarError("Error al eliminar actividad");
    }
}

/* ============================= */
/* ZIP */
/* ============================= */

let zipPendiente = [];

async function descargarZip(urls = []) {

    zipPendiente = urls;

    const modal =
        document.getElementById(
            "zipModal"
        );

    const input =
        document.getElementById(
            "zipNameInput"
        );

    if (!modal || !input) return;

    input.value =
        "evidencias";

    modal.style.display =
        "flex";

    input.focus();
}

/* ============================= */
/* MODAL EXCEL */
/* ============================= */

const excelModal =
    document.getElementById(
        "excelModal"
    );

const excelInput =
    document.getElementById(
        "excelNameInput"
    );

const excelExportType =
    document.getElementById(
        "excelExportType"
    );

const confirmarExcelBtn =
    document.getElementById(
        "confirmarExcelBtn"
    );

const cancelarExcelBtn =
    document.getElementById(
        "cancelarExcelBtn"
    );

/* ============================= */
/* EXPORTAR EXCEL */
/* ============================= */

if (confirmarExcelBtn) {

    confirmarExcelBtn.addEventListener(
        "click",
        async () => {

            const nombre =
                excelInput.value.trim()
                ||
                "actividades";

            const tipoExportacion =
                excelExportType?.value
                ||
                "todas";

            const actividadesExportar =
                tipoExportacion === "filtradas"
                    ? actividadesFiltradas
                    : actividades;

            if (
                actividadesExportar.length === 0
            ) {

                mostrarError(
                    "No hay actividades para exportar"
                );

                return;
            }

            excelModal.style.display =
                "none";

            await exportarActividadesExcel(
                actividadesExportar,
                nombre
            );

        }
    );
}

/* ============================= */
/* CANCELAR EXCEL */
/* ============================= */

if (cancelarExcelBtn) {

    cancelarExcelBtn.addEventListener(
        "click",
        () => {

            excelModal.style.display =
                "none";
        }
    );
}

/* ============================= */
/* VER EVIDENCIAS */
/* ============================= */

function verEvidencias(urls = []) {

    const modal =
        document.getElementById(
            "evidenciasModal"
        );

    const body =
        document.getElementById(
            "evidenciasBody"
        );

    if (!modal || !body) return;

    body.innerHTML = "";

    if (!urls.length) {

        body.innerHTML = `
            <p>No hay evidencias</p>
        `;

        modal.style.display =
            "flex";

        return;
    }

    const grid =
        document.createElement(
            "div"
        );

    grid.className =
        "evidencia-grid";

    urls.forEach(url => {

        const imageUrl =
            url?.url ||
            url ||
            "";

        const card =
            document.createElement(
                "div"
            );

        card.className =
            "evidencia-card";

        card.innerHTML = `

            <img src="${imageUrl}" alt="evidencia">

            <div class="evidencia-actions">

                <a
                    href="${imageUrl}"
                    target="_blank"
                    class="btn btn-sm btn-secondary"
                >
                    Abrir
                </a>

            </div>

        `;

        grid.appendChild(card);
    });

    body.appendChild(grid);

    /* ============================= */
    /* BOTÓN ZIP */
    /* ============================= */

    const btnZip =
        document.createElement(
            "button"
        );

    btnZip.className =
        "btn btn-success mt-3";

    btnZip.textContent =
        "Descargar ZIP";

    btnZip.addEventListener(
        "click",
        () => {

            const soloUrls =
                urls.map(u =>

                    typeof u === "string"

                    ? u

                    : u.url
                );

            descargarZip(
                soloUrls
            );
        }
    );

    body.appendChild(btnZip);

    modal.style.display =
        "flex";
}

/* ============================= */
/* ACTIVAR BOTÓN EDITAR SITE */
/* ============================= */

function activarBotonEditarSite(actividad) {

    const editarSiteBtn =
        document.getElementById(
            "editarSiteBtn"
        );

    if (!editarSiteBtn) return;

    editarSiteBtn.addEventListener(
        "click",
        () => {

            const detalleSiteValor =
                document.getElementById(
                    "detalleSiteValor"
                );

            if (!detalleSiteValor) return;


            /* ============================= */
            /* CLIENTE */
            /* ============================= */

            const cliente =
                actividad.cliente?.seleccionado
                ||
                actividad.cliente?.otro
                ||
                "-";


            /* ============================= */
            /* SITES DEL CLIENTE */
            /* ============================= */

            const sitesCliente =
                sites.filter(
                    site =>
                        site.clienteNombre === cliente
                );


            /* ============================= */
            /* MOSTRAR SELECT */
            /* ============================= */

            detalleSiteValor.innerHTML = `

                <div class="w-100">

                    <select
                        id="editarSiteSelect"
                        class="form-select form-select-sm"
                    >

                        <option value="">
                            Seleccione un Site oficial
                        </option>

                        ${
                            sitesCliente.map(site => `

                                <option
                                    value="${site.codigo}"
                                >
                                    ${site.codigo} - ${site.nombre}
                                </option>

                            `).join("")
                        }

                    </select>


                    <div class="mt-2 d-flex gap-2">

                        <button
                            type="button"
                            class="btn btn-sm btn-outline-secondary"
                            id="cancelarEditarSiteBtn"
                        >
                            Cancelar
                        </button>


                        <button
                            type="button"
                            class="btn btn-sm btn-primary"
                            id="guardarSiteBtn"
                        >
                            Guardar
                        </button>

                    </div>

                </div>

            `;


            /* ============================= */
            /* ELEMENTOS */
            /* ============================= */

            const selectSite =
                document.getElementById(
                    "editarSiteSelect"
                );

            const cancelarBtn =
                document.getElementById(
                    "cancelarEditarSiteBtn"
                );

            const guardarBtn =
                document.getElementById(
                    "guardarSiteBtn"
                );


            /* ============================= */
            /* CANCELAR */
            /* ============================= */

            if (cancelarBtn) {

                cancelarBtn.addEventListener(
                    "click",
                    () => {

                        detalleSiteValor.innerHTML = `

                            <span>
                                ${
                                    actividad.site?.nombre
                                    ||
                                    "-"
                                }
                            </span>


                            <span
                                class="ms-2 text-warning"
                                title="Site ingresado manualmente"
                            >
                                ⚠
                            </span>


                            <button
                                type="button"
                                class="btn btn-sm btn-outline-secondary ms-2"
                                id="editarSiteBtn"
                            >
                                Editar
                            </button>

                        `;


                        activarBotonEditarSite(
                            actividad
                        );

                    }
                );

            }


            /* ============================= */
            /* GUARDAR */
            /* ============================= */

            if (guardarBtn) {

                guardarBtn.addEventListener(
                    "click",
                    async () => {

                        const codigoSeleccionado =
                            selectSite?.value;


                        if (!codigoSeleccionado) {

                            mostrarError(
                                "Seleccione un Site oficial"
                            );

                            return;
                        }


                        const siteSeleccionado =
                            sites.find(
                                site =>
                                    site.codigo ===
                                    codigoSeleccionado
                            );


                        if (!siteSeleccionado) {

                            mostrarError(
                                "No se encontró el Site seleccionado"
                            );

                            return;
                        }


                        try {

                            guardarBtn.disabled =
                                true;

                            guardarBtn.textContent =
                                "Guardando...";


                            /* ============================= */
                            /* FIRESTORE */
                            /* ============================= */

                            await updateDoc(
                                doc(
                                    db,
                                    "actividades",
                                    actividad.id
                                ),
                                {

                                    site: {

                                        codigo:
                                            siteSeleccionado.codigo,

                                        nombre:
                                            siteSeleccionado.nombre,

                                        clienteNombre:
                                            siteSeleccionado.clienteNombre

                                    },

                                    siteManual:
                                        false

                                }
                            );


                            /* ============================= */
                            /* ACTUALIZAR MEMORIA */
                            /* ============================= */

                            actividad.site = {

                                codigo:
                                    siteSeleccionado.codigo,

                                nombre:
                                    siteSeleccionado.nombre,

                                clienteNombre:
                                    siteSeleccionado.clienteNombre

                            };


                            actividad.siteManual =
                                false;


                            const indice =
                                actividades.findIndex(
                                    a =>
                                        a.id ===
                                        actividad.id
                                );


                            if (indice !== -1) {

                                actividades[indice] =
                                    actividad;

                            }


                            /* ============================= */
                            /* CERRAR MODAL */
                            /* ============================= */

                            const modal =
                                document.getElementById(
                                    "detalleActividadModal"
                                );


                            if (modal) {

                                modal.style.display =
                                    "none";

                            }


                            /* ============================= */
                            /* ACTUALIZAR TABLA */
                            /* ============================= */

                            render(
                                "actividades"
                            );


                            mostrarExito(
                                "Site normalizado correctamente"
                            );

                        } catch (error) {

                            console.error(
                                "Error normalizando Site:",
                                error
                            );


                            guardarBtn.disabled =
                                false;

                            guardarBtn.textContent =
                                "Guardar";


                            mostrarError(
                                "No se pudo normalizar el Site"
                            );

                        }

                    }
                );

            }

        }
    );

}

/* ============================= */
/* EDITAR EQUIPO MANUAL */
/* ============================= */

async function editarEquipoManualDetalle(index) {

    const actividad =
        actividades.find(
            a =>
                a.id ===
                document
                    .querySelector(
                        "#detalleActividadBody"
                    )
                    ?.dataset.actividadId
        );

    if (!actividad) {
        return;
    }

    const equiposActividad =
        Array.isArray(
            actividad.equipos
        )
            ? actividad.equipos
            : [];

    const equipo =
        equiposActividad[index];

    if (
        !equipo ||
        equipo.equipoManual !== true
    ) {
        return;
    }

    const modalDetalle =
        document.getElementById(
            "detalleActividadModal"
        );

    if (modalDetalle) {
        modalDetalle.style.display =
            "none";
    }

    let equipoSeleccionado = null;

    const resultado =
        await Swal.fire({

            title:
                "Editar equipo manual",

            html: `

                <div class="text-start">

                    <!-- EQUIPO -->

                    <div class="mb-3 position-relative">

                        <label
                            for="editarEquipoBusqueda"
                            class="form-label fw-semibold"
                        >
                            Equipo
                        </label>

                        <input
                            type="text"
                            id="editarEquipoBusqueda"
                            class="form-control"
                            placeholder="Buscar equipo"
                            autocomplete="off"
                            value=""
                        >

                        <div
                            id="editarEquipoDropdown"
                            class="list-group position-absolute w-100 shadow-sm d-none"
                            style="
                                z-index: 1056;
                                max-height: 180px;
                                overflow-y: auto;
                                font-size: 0.875rem;
                            "
                        ></div>

                    </div>


                    <!-- PART NUMBER -->

                    <div class="mb-3">

                        <label
                            for="editarEquipoPartNumber"
                            class="form-label fw-semibold"
                        >
                            Part Number
                        </label>

                        <input
                            type="text"
                            id="editarEquipoPartNumber"
                            class="form-control"
                            readonly
                            value=""
                        >

                    </div>


                    <!-- SERIAL NUMBER -->

                    <div class="mb-2">

                        <label
                            for="editarEquipoSerialNumber"
                            class="form-label fw-semibold"
                        >
                            Serial Number
                        </label>

                        <input
                            type="text"
                            id="editarEquipoSerialNumber"
                            class="form-control"
                            placeholder="Serial Number"
                            disabled
                            value=""
                        >

                    </div>

                </div>

            `,

            showCancelButton: true,

            confirmButtonText:
                "Guardar",

            cancelButtonText:
                "Cancelar",

            didOpen: () => {

                const equipoBusqueda =
                    document.getElementById(
                        "editarEquipoBusqueda"
                    );

                const equipoDropdown =
                    document.getElementById(
                        "editarEquipoDropdown"
                    );

                const partNumberInput =
                    document.getElementById(
                        "editarEquipoPartNumber"
                    );

                const serialNumberInput =
                    document.getElementById(
                        "editarEquipoSerialNumber"
                    );

                const renderEquipos =
                    (filtro = "") => {

                        equipoDropdown.innerHTML =
                            "";

                        const texto =
                            filtro
                                .trim()
                                .toLowerCase();

                        const resultados =
                            equiposCatalogo.filter(
                                e => {

                                    const nombre =
                                        (
                                            e.nombre ||
                                            ""
                                        )
                                            .toLowerCase();

                                    const partNumber =
                                        (
                                            e.partNumber ||
                                            ""
                                        )
                                            .toLowerCase();

                                    return (
                                        nombre.includes(
                                            texto
                                        ) ||
                                        partNumber.includes(
                                            texto
                                        )
                                    );

                                }
                            );


                        if (
                            resultados.length ===
                            0
                        ) {

                            equipoDropdown.innerHTML = `
                                <div
                                    class="list-group-item text-muted py-2"
                                    style="font-size: 0.875rem;"
                                >
                                    No se encontraron equipos
                                </div>
                            `;

                            equipoDropdown.classList.remove(
                                "d-none"
                            );

                            return;
                        }


                        resultados.forEach(
                            e => {

                                const item =
                                    document.createElement(
                                        "button"
                                    );

                                item.type =
                                    "button";

                                item.className =
                                    "list-group-item list-group-item-action py-2";

                                item.innerHTML = `

                                    <div
                                        style="
                                            font-size: 0.875rem;
                                            font-weight: 500;
                                        "
                                    >
                                        ${e.nombre || "-"}
                                    </div>

                                    <div
                                        class="text-muted"
                                        style="
                                            font-size: 0.75rem;
                                        "
                                    >
                                        PN:
                                        ${e.partNumber || "-"}
                                    </div>

                                `;

                                item.addEventListener(
                                    "click",
                                    () => {

                                        equipoSeleccionado =
                                            e;

                                        equipoBusqueda.value =
                                            e.nombre || "";

                                        partNumberInput.value =
                                            e.partNumber || "";

                                        const tieneSerial =
                                            e.tieneSerial === true ||
                                            e.tieneSerial === "true";


                                        serialNumberInput.disabled =
                                            !tieneSerial;

                                        serialNumberInput.required =
                                            tieneSerial;

                                        serialNumberInput.placeholder =
                                            tieneSerial
                                                ? "Serial Number (obligatorio)"
                                                : "No aplica";


                                        if (
                                            !tieneSerial
                                        ) {

                                            serialNumberInput.value =
                                                "";

                                        }


                                        equipoDropdown.classList.add(
                                            "d-none"
                                        );

                                    }
                                );


                                equipoDropdown.appendChild(
                                    item
                                );

                            }
                        );


                        equipoDropdown.classList.remove(
                            "d-none"
                        );

                    };


                equipoBusqueda.addEventListener(
                    "focus",
                    () => {

                        renderEquipos(
                            equipoBusqueda.value
                        );

                    }
                );

                equipoBusqueda.addEventListener(
                    "click",
                    () => {

                        renderEquipos(
                            equipoBusqueda.value
                        );

                    }
                );


                equipoBusqueda.addEventListener(
    "input",
    () => {

        equipoSeleccionado =
            null;

        partNumberInput.value =
            "";

        serialNumberInput.value =
            "";

        serialNumberInput.disabled =
            true;

        serialNumberInput.required =
            false;

        serialNumberInput.placeholder =
            "Serial Number";

        renderEquipos(
            equipoBusqueda.value
        );

    }
);

            },

            preConfirm: () => {

                const equipoBusqueda =
                    document.getElementById(
                        "editarEquipoBusqueda"
                    );

                const partNumberInput =
                    document.getElementById(
                        "editarEquipoPartNumber"
                    );

                const serialNumberInput =
                    document.getElementById(
                        "editarEquipoSerialNumber"
                    );


                if (!equipoSeleccionado) {

                    Swal.showValidationMessage(
                        "Seleccione un equipo del catálogo"
                    );

                    return false;
                }

                const nombre =
                    equipoSeleccionado.nombre ||
                    "";

                const partNumber =
                    equipoSeleccionado.partNumber ||
                    "";


                const tieneSerial =
                    equipoSeleccionado.tieneSerial === true ||
                    equipoSeleccionado.tieneSerial === "true";


                const serialNumber =
                    serialNumberInput.value
                        .trim();


                if (
                    tieneSerial &&
                    !serialNumber
                ) {

                    Swal.showValidationMessage(
                        "Ingrese el Serial Number"
                    );

                    return false;
                }


                return {

                    nombre,

                    partNumber,

                    serialNumber:
                        tieneSerial
                            ? serialNumber
                            : "",

                    equipoManual:
                        false

                };

            }

        });


    if (
        !resultado.isConfirmed
    ) {

        verDetalleActividad(
            actividad
        );

        return;
    }


    try {

        const equiposActualizados =
            [...equiposActividad];

        equiposActualizados[index] =
            resultado.value;


        await updateDoc(
            doc(
                db,
                "actividades",
                actividad.id
            ),
            {
                equipos:
                    equiposActualizados
            }
        );


        actividad.equipos =
            equiposActualizados;


        const indice =
            actividades.findIndex(
                a =>
                    a.id ===
                    actividad.id
            );


        if (indice !== -1) {

            actividades[indice] =
                actividad;

        }


        await mostrarExito(
            "Equipo actualizado correctamente"
        );


        verDetalleActividad(
            actividad
        );


        setTimeout(() => {

            window.location.reload();

        }, 500);


    } catch (error) {

        console.error(
            "Error actualizando equipo:",
            error
        );

        mostrarError(
            "No se pudo actualizar el equipo"
        );

    }

}

/* ============================= */
/* VER DETALLE ACTIVIDAD */
/* ============================= */

function verDetalleActividad(actividad) {

    const modal =
        document.getElementById(
            "detalleActividadModal"
        );

    const body =
        document.getElementById(
            "detalleActividadBody"
        );

    if (!modal || !body) return;

    body.dataset.actividadId =
        actividad.id;


    /* ============================= */
    /* PERSONAL */
    /* ============================= */

    let personal = [];

    if (
        Array.isArray(
            actividad.personal?.seleccionados
        )
    ) {

        personal =
            actividad.personal.seleccionados;

    } else if (
        actividad.personal?.seleccionados
    ) {

        personal =
            String(
                actividad.personal.seleccionados
            )
            .split(",");

    } else if (
        Array.isArray(
            actividad.personal
        )
    ) {

        personal =
            actividad.personal;

    }

    if (
        actividad.personal?.otro
    ) {

        const otros =
            String(
                actividad.personal.otro
            )
            .split(",");

        personal.push(
            ...otros
        );

    }

    personal =
        personal
            .map(nombre =>
                String(nombre).trim()
            )
            .filter(nombre =>
                nombre !== ""
            );


    /* ============================= */
    /* CLIENTE */
    /* ============================= */

    const cliente =
        actividad.cliente?.seleccionado
        ||
        actividad.cliente?.otro
        ||
        "-";


    /* ============================= */
    /* PROYECTO */
    /* ============================= */

    const proyecto =
        actividad.proyecto?.seleccionado
        ||
        actividad.proyecto?.otro
        ||
        "-";

    /* ============================= */
    /* NORMALIZACIÓN SITE */
    /* ============================= */

    const sitesCliente =
        sites.filter(
            site =>
                site.clienteNombre === cliente
        );

    const normalizacionSiteHTML =
        actividad.siteManual === true

            ?

            `
            <div class="mt-3">

                <label
                    for="normalizarSiteSelect"
                    class="form-label fw-semibold"
                >
                    Normalizar Site
                </label>

                <select
                    id="normalizarSiteSelect"
                    class="form-select"
                >

                    <option value="">
                        Seleccione un Site oficial
                    </option>

                    ${
                        sitesCliente.map(site => `
                            <option
                                value="${site.codigo}"
                            >
                                ${site.codigo} - ${site.nombre}
                            </option>
                        `).join("")
                    }

                </select>

                <small class="text-muted">
                    Seleccione el Site oficial correspondiente para reemplazar
                    el registro manual.
                </small>

            </div>
            `

            :

            "";


    /* ============================= */
    /* ACTIVIDADES */
    /* ============================= */

    let actividadesTexto = [];

    if (
        Array.isArray(
            actividad.actividades
        )
    ) {

        actividadesTexto =
            actividad.actividades;

    } else if (
        actividad.actividades
    ) {

        actividadesTexto =
            String(
                actividad.actividades
            )
            .split(",");

    }

    actividadesTexto =
        actividadesTexto
            .map(item =>
                String(item).trim()
            )
            .filter(item =>
                item !== ""
            );


    /* ============================= */
    /* EQUIPOS */
    /* ============================= */

    const equipos =
        Array.isArray(
            actividad.equipos
        )
            ? actividad.equipos
            : [];


    /* ============================= */
    /* MATERIALES */
    /* ============================= */

    const materiales =
        Array.isArray(
            actividad.materiales
        )
            ? actividad.materiales
            : [];


    /* ============================= */
    /* RENDER LISTA PERSONAL */
    /* ============================= */

    const personalHTML =
        personal.length > 0

            ?

            `<div class="detalle-lista">
                ${personal.map(
                    (nombre, index) => `
                        <div class="detalle-lista-item">

                            <span class="detalle-lista-numero">
                                ${index + 1}
                            </span>

                            <span class="detalle-lista-texto">
                                ${nombre}
                            </span>

                        </div>
                    `
                ).join("")}
            </div>`

            :

            `<span class="detalle-vacio">
                Sin personal registrado
            </span>`;


    /* ============================= */
    /* RENDER ACTIVIDADES */
    /* ============================= */

    const actividadesHTML =
        actividadesTexto.length > 0

            ?

            `<div class="detalle-lista">
                ${actividadesTexto.map(
                    (item, index) => `
                        <div class="detalle-lista-item">

                            <span class="detalle-lista-numero">
                                ${index + 1}
                            </span>

                            <span class="detalle-lista-texto">
                                ${item}
                            </span>

                        </div>
                    `
                ).join("")}
            </div>`

            :

            `<span class="detalle-vacio">
                Sin actividades registradas
            </span>`;

    /* ============================= */
    /* RENDER EQUIPOS */
    /* ============================= */

    const equiposHTML =
        equipos.length > 0

            ?

            `<div class="detalle-lista">

                ${equipos.map(
                    (equipo, index) => `

                        <div class="detalle-lista-item">

                            <span class="detalle-lista-numero">
                                ${index + 1}
                            </span>

                            <div class="detalle-lista-texto">

                                <div>

                                    <strong>
                                        ${equipo.nombre || "Equipo"}
                                    </strong>

                                    ${
                                        equipo.equipoManual === true
                                            ?
                                            `
                                                <span
                                                    class="ms-2 text-warning"
                                                    title="Equipo ingresado manualmente. Requiere normalización."
                                                    style="cursor: help;"
                                                >
                                                    ⚠
                                                </span>
                                            `
                                            :
                                            ""
                                    }

                                </div>

                                ${
                                    equipo.partNumber
                                        ?

                                        `<small class="detalle-lista-secundario">
                                            Part Number:
                                            ${equipo.partNumber}
                                        </small>`

                                        :

                                        ""
                                }

                                ${
                                    equipo.serialNumber
                                        ?

                                        `<small class="detalle-lista-secundario">
                                            Serial Number:
                                            ${equipo.serialNumber}
                                        </small>`

                                        :

                                        ""
                                }

                                ${
                                    equipo.equipoManual === true
                                        ?

                                        `
                                            <div class="mt-2">

                                                <button
                                                    type="button"
                                                    class="btn btn-sm btn-outline-secondary"
                                                    onclick="editarEquipoManualDetalle(${index})"
                                                >
                                                    Editar
                                                </button>

                                            </div>
                                        `

                                        :

                                        ""
                                }

                            </div>

                        </div>

                    `
                ).join("")}

            </div>`

            :

            `<span class="detalle-vacio">
                Sin equipos registrados
            </span>`;


    /* ============================= */
    /* RENDER MATERIALES */
    /* ============================= */

    const materialesHTML =
        materiales.length > 0

            ?

            `<div class="detalle-lista">
                ${materiales.map(
                    (material, index) => `
                        <div class="detalle-lista-item">

                            <span class="detalle-lista-numero">
                                ${index + 1}
                            </span>

                            <span class="detalle-lista-texto">

                                ${
                                    typeof material === "string"

                                        ?

                                        material

                                        :

                                        material.nombre || "Material"
                                }

                            </span>

                        </div>
                    `
                ).join("")}
            </div>`

            :

            `<span class="detalle-vacio">
                Sin materiales registrados
            </span>`;


    /* ============================= */
    /* HTML DEL MODAL */
    /* ============================= */

    body.innerHTML = `

        <div class="row g-3">


            <!-- ========================= -->
            <!-- INFORMACIÓN GENERAL -->
            <!-- ========================= -->

            <div class="col-12">

                <div class="detalle-seccion">

                    <div class="detalle-seccion-titulo">
                        Información general
                    </div>


                    <div class="row">

                        <div class="col-md-6">

                            <div class="detalle-campo">

                                <span class="detalle-label">
                                    Fecha
                                </span>

                                <span class="detalle-valor">
                                    ${actividad.fecha || "-"}
                                </span>

                            </div>


                            <div class="detalle-campo">

                                <span class="detalle-label">
                                    Hora inicio
                                </span>

                                <span class="detalle-valor">
                                    ${actividad.horaInicio || "-"}
                                </span>

                            </div>


                            <div class="detalle-campo">

                                <span class="detalle-label">
                                    Hora fin
                                </span>

                                <span class="detalle-valor">
                                    ${actividad.horaFin || "-"}
                                </span>

                            </div>


                            <div class="detalle-campo">

                                <span class="detalle-label">
                                    Registrado por
                                </span>

                                <span class="detalle-valor">
                                    ${
                                        actividad.registradoPor?.usuario
                                        ||
                                        actividad.usuario
                                        ||
                                        "-"
                                    }
                                </span>

                            </div>

                        </div>


                        <div class="col-md-6">

                            <div class="detalle-campo">

                                <span class="detalle-label">
                                    Cliente
                                </span>

                                <span class="detalle-valor">
                                    ${cliente}
                                </span>

                            </div>


                            <div class="detalle-campo">

                                <span class="detalle-label">
                                    Proyecto
                                </span>

                                <span class="detalle-valor">
                                    ${proyecto}
                                </span>

                            </div>


                            <div
                                class="detalle-campo"
                                id="detalleSiteCampo"
                            >

                                <span class="detalle-label">
                                    Site
                                </span>

                                <span
                                    class="detalle-valor"
                                    id="detalleSiteValor"
                                >

                                    <span>
                                        ${
                                            actividad.site?.nombre
                                            ||
                                            "-"
                                        }
                                    </span>

                                    ${
                                        actividad.siteManual === true
                                            ? `
                                                <span
                                                    class="ms-2 text-warning"
                                                    title="Site ingresado manualmente"
                                                >
                                                    ⚠
                                                </span>

                                                <button
                                                    type="button"
                                                    class="btn btn-sm btn-outline-secondary ms-2"
                                                    id="editarSiteBtn"
                                                >
                                                    Editar
                                                </button>
                                            `
                                            : ""
                                    }

                                </span>

                            </div>


                            <div class="detalle-campo">

                                <span class="detalle-label">
                                    Estado
                                </span>

                                <span class="detalle-valor">

                                    ${
                                        actividad.culminado === "si"

                                            ?

                                            `<span class="detalle-estado culminado">
                                                Culminado
                                            </span>`

                                            :

                                            `<span class="detalle-estado proceso">
                                                En proceso
                                            </span>`
                                    }

                                </span>

                            </div>

                        </div>

                    </div>

                </div>

            </div>


            <!-- ========================= -->
            <!-- PERSONAL -->
            <!-- ========================= -->

            <div class="col-md-6">

                <div class="detalle-seccion h-100">

                    <div class="detalle-seccion-titulo">
                        Personal
                    </div>

                    ${personalHTML}

                </div>

            </div>


            <!-- ========================= -->
            <!-- ACTIVIDADES -->
            <!-- ========================= -->

            <div class="col-md-6">

                <div class="detalle-seccion h-100">

                    <div class="detalle-seccion-titulo">
                        Actividades
                    </div>

                    ${actividadesHTML}

                </div>

            </div>


            <!-- ========================= -->
            <!-- EQUIPOS -->
            <!-- ========================= -->

            <div class="col-md-6">

                <div class="detalle-seccion h-100">

                    <div class="detalle-seccion-titulo">
                        Equipos
                    </div>

                    ${equiposHTML}

                </div>

            </div>


            <!-- ========================= -->
            <!-- MATERIALES -->
            <!-- ========================= -->

            <div class="col-md-6">

                <div class="detalle-seccion h-100">

                    <div class="detalle-seccion-titulo">
                        Materiales
                    </div>

                    ${materialesHTML}

                </div>

            </div>


            <!-- ========================= -->
            <!-- DESCRIPCIÓN -->
            <!-- ========================= -->

            <div class="col-12">

                <div class="detalle-seccion">

                    <div class="detalle-seccion-titulo">
                        Descripción
                    </div>

                    <div class="detalle-texto">

                        ${
                            actividad.descripcion
                            ||
                            "Sin descripción registrada."
                        }

                    </div>

                </div>

            </div>


            <!-- ========================= -->
            <!-- AVANCE Y PENDIENTES -->
            <!-- ========================= -->

            <div class="col-md-6">

                <div class="detalle-seccion h-100">

                    <div class="detalle-seccion-titulo">
                        Avance
                    </div>

                    <div class="detalle-texto">

                        ${
                            actividad.avance
                            ||
                            "Sin información."
                        }

                    </div>

                </div>

            </div>


            <div class="col-md-6">

                <div class="detalle-seccion h-100">

                    <div class="detalle-seccion-titulo">
                        Pendientes
                    </div>

                    <div class="detalle-texto">

                        ${
                            actividad.pendientes
                            ||
                            "Sin pendientes registrados."
                        }

                    </div>

                </div>

            </div>


        </div>

    `;


    /* ============================= */
    /* ACTIVAR EDITAR SITE */
    /* ============================= */

    if (actividad.siteManual === true) {

        activarBotonEditarSite(
            actividad
        );

    }


    /* ============================= */
    /* MOSTRAR MODAL */
    /* ============================= */

    modal.style.display =
        "flex";
}

const cerrarDetalleBtn =
    document.getElementById(
        "cerrarDetalleBtn"
    );


if(cerrarDetalleBtn){

    cerrarDetalleBtn.addEventListener(
        "click",
        ()=>{

            document.getElementById(
                "detalleActividadModal"
            ).style.display =
                "none";

        }
    );

}

/* ============================= */
/* GLOBAL */
/* ============================= */

window.eliminarActividad =
    eliminarActividad;

window.verEvidencias =
    verEvidencias;

window.verDetalleActividad =
    verDetalleActividad;

window.descargarZip =
    descargarZip;

window.editarEquipoManualDetalle =
    editarEquipoManualDetalle;

/* ============================= */
/* MODAL ZIP */
/* ============================= */

const zipModal =
    document.getElementById(
        "zipModal"
    );

const zipInput =
    document.getElementById(
        "zipNameInput"
    );

const confirmarZipBtn =
    document.getElementById(
        "confirmarZipBtn"
    );

const cancelarZipBtn =
    document.getElementById(
        "cancelarZipBtn"
    );

/* ============================= */
/* CONFIRMAR ZIP */
/* ============================= */

if (confirmarZipBtn) {

    confirmarZipBtn.addEventListener(
        "click",
        async () => {

            const nombre =
                zipInput.value.trim()

                ||

                "evidencias";

            zipModal.style.display =
                "none";

            mostrarCarga(
                "Generando ZIP",
                "Preparando descarga..."
            );

            await generarZip(
                zipPendiente,
                nombre
            );

            ocultarCarga();

            mostrarExito(
                "ZIP descargado correctamente"
            );
        }
    );
}

/* ============================= */
/* CANCELAR ZIP */
/* ============================= */

if (cancelarZipBtn) {

    cancelarZipBtn.addEventListener(
        "click",
        () => {

            zipModal.style.display =
                "none";

            zipPendiente = [];
        }
    );
}

/* ============================= */
/* CLICK AFUERA */
/* ============================= */

window.addEventListener(
    "click",
    (e) => {

        if (
            e.target === zipModal
        ) {

            zipModal.style.display =
                "none";
        }
    }
);

/* ============================= */
/* MENU */
/* ============================= */

menuButtons.forEach(btn => {

    btn.addEventListener(
        "click",
        () => {

            menuButtons.forEach(b => {

                b.classList.remove(
                    "active"
                );

            });

            btn.classList.add(
                "active"
            );

            render(
                btn.dataset.view
            );
        }
    );
});

/* ============================= */
/* INIT */
/* ============================= */

async function init() {

    const initialLoading =
        document.getElementById(
            "initialLoading"
        );

    const sesion =
        await validarSesion("admin");

    if (!sesion) {

        return;
    }

    console.log(
        "Usuario autenticado:",
        sesion
    );

    if (initialLoading) {

        initialLoading.remove();
    }

    mostrarCarga(
        "Cargando panel",
        "Obteniendo actividades..."
    );

    await cargarDatos();

    await cargarSites();

    await cargarEquiposCatalogo();

    ocultarCarga();

    render("actividades");
}

/* ============================= */
/* LOGOUT */
/* ============================= */

if (btnLogout) {

    btnLogout.addEventListener(
        "click",
        async () => {

            const result =
                await Swal.fire({

                    icon: "question",

                    title: "Cerrar sesión",

                    text:
                        "¿Desea cerrar sesión?",

                    showCancelButton: true,

                    confirmButtonText:
                        "Sí, salir",

                    cancelButtonText:
                        "Cancelar"
                });

            if (!result.isConfirmed) {
                return;
            }

            await cerrarSesion();

            await Swal.fire({

                icon: "success",

                title:
                    "Sesión cerrada",

                timer: 1000,

                showConfirmButton:
                    false
            });

            window.location.href =
                "./index.html";
        }
    );
}

init();