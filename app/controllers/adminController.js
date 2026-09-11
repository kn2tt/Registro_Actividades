import { db } from "../config/firebase.js";

import {
    collection,
    getDocs,
    deleteDoc,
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
    /* GENERAR NUEVO TBODY */
    /* ============================= */

    const nuevaVista =
        renderActividades(
            filtradas
        );


    const parser =
        new DOMParser();


    const html =
        parser.parseFromString(
            nuevaVista,
            "text/html"
        );


    const nuevoTbody =
        html.querySelector(
            "tbody"
        );


    if (nuevoTbody) {

        tbody.innerHTML =
            nuevoTbody.innerHTML;

    }


    /* ============================= */
    /* REACTIVAR BOTONES */
    /* ============================= */

    activarEventosEvidencias();

    activarEventosDetalle();

    activarEventosRegistros();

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
        viewContainer.innerHTML = renderActividades(actividades);
        activarEventosTabla();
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

        render("actividades");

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

            excelModal.style.display =
                "none";

            await exportarActividadesExcel(
                actividades,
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

                                <strong>
                                    ${equipo.nombre || "Equipo"}
                                </strong>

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


                            <div class="detalle-campo">

                                <span class="detalle-label">
                                    Site
                                </span>

                                <span class="detalle-valor">
                                    ${
                                        actividad.site?.nombre
                                        ||
                                        "-"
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

    document.body.classList.add(
        "sesion-validada"
    );

    if (initialLoading) {

        initialLoading.remove();
    }

    mostrarCarga(
        "Cargando panel",
        "Obteniendo actividades..."
    );

    await cargarDatos();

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