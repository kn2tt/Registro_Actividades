import {
    obtenerPersonal,
    obtenerClientes,
    obtenerTiposActividad,
    obtenerProyecto,
    obtenerEquipos,
    obtenerMateriales,
    obtenerSites,
    guardarActividad
} from "../services/firestoreService.js";

import {
    validarFormulario
} from "../models/actividadModel.js"

import {
    mostrarError,
    mostrarCarga,
    ocultarCarga
} from "../views/alerts.js";

import {
    guardarBorrador,
    obtenerBorrador,
    eliminarBorrador
}
from "../services/draftService.js";

import {
    guardarCache,
    obtenerCache
}
from "../services/cacheService.js";

import {
    obtenerProyectosModel
} from "../models/proyectoModel.js";

import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

import {
    validarSesion
} from "../services/authGuard.js";

// ===============================
// USUARIO AUTENTICADO
// ===============================

let usuarioAutenticado = null;

function getUsuario() {

    return usuarioAutenticado?.usuario || null;
}

// ===============================
// ENVIAR NOTIFICACIÓN DE ACTIVIDAD
// ===============================

async function enviarNotificacionActividad(
    actividad
) {

    try {

        const usuarioLogueado =
            getUsuario();

        if (!usuarioLogueado) {

            console.warn(
                "No se encontró el usuario logueado"
            );

            return;
        }


        /* ========================================= */
        /* OBTENER CORREO DEL USUARIO AUTENTICADO */
        /* ========================================= */

        const correo =
            (
                usuarioAutenticado?.correo ||
                ""
            )
                .trim()
                .toLowerCase();


        if (!correo) {

            console.warn(
                "El usuario autenticado no tiene un correo registrado:",
                usuarioLogueado
            );

            return;
        }


        /* ========================================= */
        /* ENVIAR NOTIFICACIÓN */
        /* ========================================= */

        const respuesta =
            await fetch(
                "/.netlify/functions/send-email",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        to: [
                            correo
                        ],

                        subject:
                            "Nueva actividad registrada",

                        html: `
                            <h2>
                                Nueva actividad registrada
                            </h2>

                            <p>
                                Se ha registrado una nueva
                                actividad en el sistema.
                            </p>

                            <hr>

                            <p>
                                <strong>Usuario:</strong>
                                ${actividad.usuario || "No especificado"}
                            </p>

                            <p>
                                <strong>Fecha:</strong>
                                ${actividad.fecha || "No especificada"}
                            </p>

                            <p>
                                <strong>Cliente:</strong>
                                ${actividad.cliente?.seleccionado || "No especificado"}
                            </p>

                            <p>
                                <strong>Proyecto:</strong>
                                ${actividad.proyecto?.seleccionado || "No especificado"}
                            </p>

                            <p>
                                <strong>Site:</strong>
                                ${
                                    actividad.site
                                        ? `${actividad.site.codigo} - ${actividad.site.nombre}`
                                        : "No especificado"
                                }
                            </p>

                            <p>
                                <strong>Descripción:</strong>
                                ${actividad.descripcion || "Sin descripción"}
                            </p>

                            <hr>

                            <p>
                                Este correo fue generado
                                automáticamente por el sistema
                                de Registro de Actividades.
                            </p>
                        `
                    })
                }
            );


        const resultado =
            await respuesta.json();


        if (
            !respuesta.ok ||
            !resultado.success
        ) {

            console.error(
                "No se pudo enviar la notificación:",
                resultado
            );

            return;
        }


        console.log(
            "Notificación enviada correctamente:",
            correo
        );


    } catch (error) {

        console.error(
            "Error enviando notificación:",
            error
        );
    }
}

// ===============================
// ELEMENTOS
// ===============================
const form = document.getElementById("actividadForm");

const clienteSelect = document.getElementById("clienteSelect");

const proyectoContainer = document.getElementById("proyectoContainer");
const nombreProyecto = document.getElementById("nombreProyecto");

const personalInput = document.getElementById("personalInput");
const listaPersonal = document.getElementById("listaPersonal");
const personalDropdown = document.getElementById("personalDropdown");

const tipoActividadInput = document.getElementById("tipoActividadInput");

const tipoActividadDropdown = document.getElementById("tipoActividadDropdown");
const listaActividades = document.getElementById("listaActividades");

const siteSelect = document.getElementById("site");
const equipoInput = document.getElementById("equipoInput");

const equipoDropdown = document.getElementById("equipoDropdown");
const materialSelect = document.getElementById("materialSelect");

const listaEquipos = document.getElementById("listaEquipos");
const listaMateriales = document.getElementById("listaMateriales");

const evidenciaInput = document.getElementById("evidencias");
const listaEvidencias = document.getElementById("listaEvidencias");

const avanceSection = document.getElementById("avanceSection");

// ===============================
// ESTADO
// ===============================
let equiposAgregados = [];
let materialesAgregados = [];
let actividadesSeleccionadas = [];
let evidenciasSeleccionadas = [];
let todosLosSites = [];
let personalSeleccionado = [];

let siteManual = false;


window.personalSeleccionado = personalSeleccionado;
window.actividadesSeleccionadas = actividadesSeleccionadas;

// ===============================
// CACHE
// ===============================
let estadoFormulario = {};

let personal = null;
let clientes = null;
let tipos = null;
let equipos = null;
let materiales = null;
let proyectos = null;
let sites = null;

// ===============================
// HELPERS
// ===============================
function getChecked(containerId) {
    return Array.from(
        document.querySelectorAll(`#${containerId} input:checked`)
    ).map(i => i.value);
}

// ===============================
// PERSONAL
// ===============================

function renderPersonal() {

    listaPersonal.innerHTML =
        personalSeleccionado.map(
            (nombre, index) => `
                <div class="
                    seleccion-item
                ">

                    <span>
                        ${nombre}
                    </span>

                    <button
                        type="button"
                        class="btn btn-danger btn-sm"
                        onclick="eliminarPersonal(${index})"
                    >
                        X
                    </button>

                </div>
            `
        ).join("");
}

window.eliminarPersonal =
(index) => {


    personalSeleccionado.splice(
        index,
        1
    );


    window.personalSeleccionado =
        personalSeleccionado;


    renderPersonal();


    const user = getUsuario();


    if(user){

        estadoFormulario =
            obtenerEstadoFormulario();


        guardarBorrador(
            estadoFormulario,
            user
        );

    }

};

// ===============================
// PERSONAL - BUSCADOR + CHECKBOX
// ===============================

function renderPersonalDropdown(filtro = "") {

    personalDropdown.innerHTML = "";

    if (!Array.isArray(personal)) {
        return;
    }

    const texto =
        filtro.trim().toLowerCase();

    const resultados =
        personal.filter(p =>
            p.nombre
                .toLowerCase()
                .includes(texto)
        );

    if (resultados.length === 0) {

        personalDropdown.innerHTML = `
            <div class="selector-empty">
                No encontrado
            </div>
        `;

        personalDropdown.classList.add("show");

        return;
    }

    resultados.forEach((p, index) => {

        const id =
            `personal_${index}_${p.nombre
                .replace(/\s+/g, "_")
                .replace(/[^\w-]/g, "")}`;

        const seleccionado =
            personalSeleccionado.includes(
                p.nombre
            );

        const item =
            document.createElement("div");

        item.className =
            "selector-option";

        item.innerHTML = `
            <input
                type="checkbox"
                id="${id}"
                value="${p.nombre}"
                ${seleccionado ? "checked" : ""}
            >

            <label for="${id}">
                ${p.nombre}
            </label>
        `;

        const checkbox =
            item.querySelector("input");

        checkbox.addEventListener(
            "change",
            () => {

                if (checkbox.checked) {

                    if (
                        !personalSeleccionado.includes(
                            p.nombre
                        )
                    ) {

                        personalSeleccionado.push(
                            p.nombre
                        );
                    }

                } else {

                    personalSeleccionado =
                        personalSeleccionado.filter(
                            nombre =>
                                nombre !== p.nombre
                        );

                }

                window.personalSeleccionado =
                    personalSeleccionado;

                renderPersonal();

                // Limpiar filtro
                personalInput.value = "";

                // Volver a mostrar todos
                renderPersonalDropdown("");

                // Guardar borrador
                guardarBorradorActual();

            }
        );

        personalDropdown.appendChild(item);

    });

    personalDropdown.classList.add("show");
}

// ===============================
// EVIDENCIAS
// ===============================
evidenciaInput?.addEventListener("change", (e) => {

    const files =
        Array.from(
            e.target.files || []
        );

    evidenciasSeleccionadas =
        [
            ...evidenciasSeleccionadas,
            ...files
        ];

    renderEvidencias();

    syncFiles();

    const user = getUsuario();

    if(user){

        estadoFormulario =
            obtenerEstadoFormulario();

        guardarBorrador(
            estadoFormulario,
            user
        );

    }


});

function syncFiles() {
    const dt = new DataTransfer();
    evidenciasSeleccionadas.forEach(f => dt.items.add(f));
    evidenciaInput.files = dt.files;
}

function renderEvidencias() {
    listaEvidencias.innerHTML = "";

    evidenciasSeleccionadas.forEach((file, index) => {
        const url = URL.createObjectURL(file);

        const div = document.createElement("div");
        div.className = "d-flex justify-content-between align-items-center border p-2 mb-2";

        div.innerHTML = `
            <div class="d-flex align-items-center gap-2">
                <img src="${url}" width="60">
                <span>${file.name}</span>
            </div>
            <button type="button" class="btn btn-danger btn-sm">X</button>
        `;

        div.querySelector("button").addEventListener("click", () => {
            evidenciasSeleccionadas.splice(index, 1);
            renderEvidencias(); 
            syncFiles();

            const user = getUsuario();

            if (user) {
                guardarBorrador(estadoFormulario, user);
            }

        });

        listaEvidencias.appendChild(div);
    });
}

// ===============================
// COMPRIMIR IMAGEN
// ===============================

async function comprimirImagen(file) {

return new Promise((resolve) => {

    const img = new Image();

    img.onload = () => {

        const canvas =
            document.createElement("canvas");

        let width = img.width;
        let height = img.height;

        const MAX_WIDTH = 1920;

        if (width > MAX_WIDTH) {

            height =
                (height * MAX_WIDTH) / width;

            width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx =
            canvas.getContext("2d");

        ctx.drawImage(
            img,
            0,
            0,
            width,
            height
        );

        canvas.toBlob(

            (blob) => {

                resolve(

                    new File(
                        [blob],
                        file.name.replace(
                            /\.\w+$/,
                            ".webp"
                        ),
                        {
                            type: "image/webp"
                        }
                    )
                );

            },

            "image/webp",

            0.80
        );

    };

    img.src =
        URL.createObjectURL(file);

});

}

// ===============================
// GUARDAR BORRADOR INGRESADO
// ===============================

function obtenerEstadoFormulario() {

    return {

        fecha:
            document.getElementById("fechaActividad").value,

        descripcion:
            document.getElementById("descripcion").value,

        avance:
            document.getElementById("avance").value,

        pendientes:
            document.getElementById("pendientes").value,

        cliente:
            clienteSelect.value || null,

        personal:
            personalSeleccionado,

        actividades:
            actividadesSeleccionadas,

        culminado:
            document.querySelector(
                "input[name='culminado']:checked"
            )?.value || null,

        horaInicioHora:
            document.getElementById("horaInicioHora").value,

        horaInicioMinuto:
            document.getElementById("horaInicioMinuto").value,

        horaInicioPeriodo:
            document.getElementById("horaInicioPeriodo").value,

        horaFinHora:
            document.getElementById("horaFinHora").value,

        horaFinMinuto:
            document.getElementById("horaFinMinuto").value,

        horaFinPeriodo:
            document.getElementById("horaFinPeriodo").value,

        site:
            siteSelect.value,

        proyecto:
            nombreProyecto.value,

        equipos:
            equiposAgregados,

        materiales:
            materialesAgregados
    };
}

function guardarBorradorActual() {

    const user = getUsuario();

    if (!user) return;

    estadoFormulario =
        obtenerEstadoFormulario();

    guardarBorrador(
        estadoFormulario,
        user
    );
}

personalInput.addEventListener(
    "focus",
    () => {

        renderPersonalDropdown(
            personalInput.value
        );

    }
);


personalInput.addEventListener(
    "input",
    () => {

        renderPersonalDropdown(
            personalInput.value
        );

    }
);

// ===============================
// RESTAURAR BORRADOR INGRESADO
// ===============================

async function restaurarBorrador() {

    const user = getUsuario();
    if (!user) return;

    const draft = obtenerBorrador(user);
    if (!draft) return;

    document.getElementById(
        "fechaActividad"
    ).value = draft.fecha || "";

    document.getElementById(
        "horaInicioHora"
    ).value = draft.horaInicioHora || "";

    document.getElementById(
        "horaInicioMinuto"
    ).value = draft.horaInicioMinuto || "";

    document.getElementById(
        "horaInicioPeriodo"
    ).value = draft.horaInicioPeriodo || "";

    document.getElementById(
        "horaFinHora"
    ).value = draft.horaFinHora || "";

    document.getElementById(
        "horaFinMinuto"
    ).value = draft.horaFinMinuto || "";

    document.getElementById(
        "horaFinPeriodo"
    ).value = draft.horaFinPeriodo || "";

    document.getElementById(
        "descripcion"
    ).value = draft.descripcion || "";

    document.getElementById(
        "avance"
    ).value = draft.avance || "";

    document.getElementById(
        "pendientes"
    ).value = draft.pendientes || "";

    equiposAgregados =
        draft.equipos || [];

    materialesAgregados =
        draft.materiales || [];

    renderEquipos();
    renderMateriales();

    if (draft.cliente) {

        clienteSelect.value =
            draft.cliente;

        cargarSitesCliente(
            draft.cliente
        );

        await actualizarProyectosCliente(
            draft.cliente
        );

        siteSelect.value =
            draft.site || "";

    }

    if (draft.proyecto) {
        nombreProyecto.value =
            draft.proyecto;
    }

    personalSeleccionado =
        draft.personal || [];

    window.personalSeleccionado =
        personalSeleccionado;

    renderPersonal();

    actividadesSeleccionadas =
        draft.actividades || [];

    window.actividadesSeleccionadas =
        actividadesSeleccionadas;

    renderActividadesDropdown("");
    renderActividades();

    tipoActividadDropdown.classList.remove("show");

    if (draft.culminado) {

        const radio =
            document.querySelector(
                `input[name="culminado"][value="${draft.culminado}"]`
            );

        if (radio) {

            radio.checked = true;

            radio.dispatchEvent(
                new Event("change")
            );
        }
    }
}

// ===============================
// CLIENTE + PROYECTO
// ===============================
async function initClienteLogic() {

    clienteSelect.addEventListener(
        "change",
        async () => {

            const value =
                clienteSelect.value;

            cargarSitesCliente(value);

            await actualizarProyectosCliente(
                value
            );

            const user =
                getUsuario();

            if (user) {

                estadoFormulario =
                    obtenerEstadoFormulario();

                guardarBorrador(
                    estadoFormulario,
                    user
                );

            }

        }
    );

}

async function actualizarProyectosCliente(cliente) {

    const proyectos =
        await obtenerProyectosModel();

    const proyectosCliente =
        proyectos.filter(
            p => p.cliente === cliente
        );

    nombreProyecto.innerHTML = `
        <option value="">
            Seleccione proyecto
        </option>
    `;

    if (!proyectosCliente.length) {

        proyectoContainer.classList.add(
            "d-none"
        );

        return;
    }

    proyectoContainer.classList.remove(
        "d-none"
    );

    proyectosCliente.forEach(p => {

        nombreProyecto.innerHTML += `

            <option value="${p.nombre}">
                ${p.nombre}
            </option>

        `;

    });

}

// ===============================
// Sites
// ===============================

function cargarSitesCliente(clienteNombre) {

    const filtrados = todosLosSites.filter(
        site => site.clienteNombre === clienteNombre
    );

    siteManual = false;

    siteSelect.innerHTML =
        `<option value="">
            Seleccione un site
        </option>

        <option
            value="__SITE_MANUAL__"
            style="
                background-color: #ffffff;
                color: #0d6efd;
                font-weight: 500;
            "
        >
            + Ingresar Site manualmente
        </option>` +

        filtrados.map(site => `
            <option value="${site.codigo}">
                ${site.codigo} - ${site.nombre}
            </option>
        `).join("");

    const contenedorManual =
        document.getElementById("siteManualContainer");

    if (contenedorManual) {

        contenedorManual.classList.add("d-none");

        const input =
            document.getElementById("siteManualNombre");

        if (input) {
            input.value = "";
            input.required = false;
        }
    }
}

function inicializarSiteManual() {

    const contenedorSite =
        siteSelect.parentElement;

    let contenedorManual =
        document.getElementById("siteManualContainer");

    if (!contenedorManual) {

        contenedorManual =
            document.createElement("div");

        contenedorManual.id =
            "siteManualContainer";

        contenedorManual.className =
            "mt-3 d-none";

        contenedorManual.innerHTML = `

            <label
                for="siteManualNombre"
                class="form-label"
            >
                Nombre del Site
            </label>

            <input
                type="text"
                id="siteManualNombre"
                class="form-control"
                placeholder="Ejemplo: Miraflores"
            >

            <small class="text-muted">
                Ingrese solamente el nombre del Site.
            </small>
        `;

        contenedorSite.appendChild(
            contenedorManual
        );
    }

    siteSelect.addEventListener(
        "change",
        () => {

            const esManual =
                siteSelect.value === "__SITE_MANUAL__";

            siteManual = esManual;

            const input =
                document.getElementById(
                    "siteManualNombre"
                );

            if (!input) return;

            if (esManual) {

                contenedorManual.classList.remove(
                    "d-none"
                );

                input.required = true;

                input.focus();

            } else {

                contenedorManual.classList.add(
                    "d-none"
                );

                input.required = false;
                input.value = "";
            }
        }
    );
}

// ===============================
// CULMINADO
// ===============================
document.querySelectorAll("input[name='culminado']").forEach(radio => {

    radio.addEventListener("change", async () => {

        const value = document.querySelector("input[name='culminado']:checked")?.value;

        if (value === "no") {
            avanceSection.classList.remove("d-none");
        } else {
            avanceSection.classList.add("d-none");
            document.getElementById("avance").value = "";
            document.getElementById("pendientes").value = "";
        }

        const user = getUsuario();

        if (user) {
            guardarBorrador(estadoFormulario, user);
        }

    });
});


// ===============================
// EQUIPOS
// ===============================

let equipoSeleccionado = null;

let equipoManual = false;
let requiereSerialManual = false;

// ===============================
// RENDER DROPDOWN EQUIPOS
// ===============================

function renderEquiposDropdown(
    filtro = ""
) {
    equipoDropdown.innerHTML = "";

    if (!Array.isArray(equipos)) {
        return;
    }

    const texto =
        filtro
            .trim()
            .toLowerCase();

    const resultados =
        equipos.filter(e => {

            const nombre =
                (e.nombre || "")
                    .toLowerCase();

            const partNumber =
                (e.partNumber || "")
                    .toLowerCase();

            return (
                nombre.includes(texto) ||
                partNumber.includes(texto)
            );
        });

    // ===============================
    // INGRESAR EQUIPO MANUALMENTE
    // ===============================

    const opcionManual =
        document.createElement("div");

    opcionManual.className =
        "selector-option";

    opcionManual.innerHTML = `
        <div
            class="w-100 text-primary fw-semibold"
            style="cursor:pointer;"
        >
            + Ingresar equipo manualmente
        </div>
    `;

    opcionManual.addEventListener(
        "click",
        () => {
            activarEquipoManual();
        }
    );

    equipoDropdown.appendChild(
        opcionManual
    );

    // ===============================
    // SIN RESULTADOS
    // ===============================

    if (resultados.length === 0) {

        const sinResultados =
            document.createElement("div");

        sinResultados.className =
            "selector-empty";

        sinResultados.innerHTML =
            "No encontrado";

        equipoDropdown.appendChild(
            sinResultados
        );

        equipoDropdown.classList.add(
            "show"
        );

        return;
    }

    // ===============================
    // MOSTRAR RESULTADOS
    // ===============================

    resultados.forEach(
        (equipo, index) => {

            const id =
                `equipo_${index}_${equipo.nombre
                    .replace(/\s+/g, "_")
                    .replace(/[^\w-]/g, "")}`;

            const item =
                document.createElement(
                    "div"
                );

            item.className =
                "selector-option";

            item.innerHTML = `
                <div
                    id="${id}"
                    class="w-100"
                    style="cursor:pointer;"
                >
                    <strong>
                        ${equipo.nombre}
                    </strong>

                    <span class="text-muted">
                        (${equipo.partNumber || "Sin P/N"})
                    </span>
                </div>
            `;

            item.addEventListener(
                "click",
                () => {

                    seleccionarEquipo(
                        equipo
                    );

                }
            );

            equipoDropdown.appendChild(
                item
            );
        }
    );

    equipoDropdown.classList.add(
        "show"
    );
}

// ===============================
// ACTIVAR EQUIPO MANUAL
// ===============================

function activarEquipoManual() {

    equipoSeleccionado = null;
    equipoManual = true;
    requiereSerialManual = false;

    equipoInput.value = "";
    equipoInput.placeholder =
        "Ingrese nombre del equipo";

    const partNumberInput =
        document.getElementById(
            "equipoPartNumber"
        );

    const serialNumberInput =
        document.getElementById(
            "equipoSerialNumber"
        );

    // =========================================
    // LIMPIAR CAMPOS OFICIALES
    // =========================================

    partNumberInput.value = "";
    partNumberInput.readOnly = false;

    serialNumberInput.value = "";
    serialNumberInput.disabled = true;
    serialNumberInput.required = false;
    serialNumberInput.placeholder =
        "Serial Number";

    // =========================================
    // CONTENEDOR MANUAL
    // =========================================

    let contenedorManual =
        document.getElementById(
            "equipoManualContainer"
        );

    if (!contenedorManual) {

        contenedorManual =
            document.createElement("div");

        contenedorManual.id =
            "equipoManualContainer";

        contenedorManual.className =
            "mt-4";

        contenedorManual.innerHTML = `

            <div class="row g-3">

                <!-- REQUIERE SERIAL -->

                <div class="col-md-6">

                    <label
                        for="equipoManualRequiereSerial"
                        class="form-label fw-semibold"
                    >
                        ¿Requiere Serial Number?
                    </label>

                    <select
                        id="equipoManualRequiereSerial"
                        class="form-select"
                    >

                        <option value="">
                            Seleccione una opción
                        </option>

                        <option value="si">
                            Sí
                        </option>

                        <option value="no">
                            No
                        </option>

                    </select>

                </div>

                <!-- SERIAL MANUAL -->

                <div
                    id="equipoManualSerialContainer"
                    class="col-md-6"
                >

                    <label
                        for="equipoSerialNumberManual"
                        class="form-label fw-semibold"
                    >
                        Serial Number
                    </label>

                    <input
                        type="text"
                        id="equipoSerialNumberManual"
                        class="form-control"
                        placeholder="Ingrese el Serial Number"
                        disabled
                    >

                </div>

            </div>

            <!-- VOLVER AL CATÁLOGO -->

            <div class="mt-3">

                <button
                    type="button"
                    id="btnVolverEquipoCatalogo"
                    class="btn btn-outline-secondary btn-sm"
                >
                    ← Volver a seleccionar del catálogo
                </button>

            </div>

        `;

        // =========================================
        // INSERTAR DEBAJO DE LA FILA PRINCIPAL
        // =========================================

        const equiposRow =
            equipoInput.closest(".row");

        equiposRow.parentElement.insertBefore(
            contenedorManual,
            listaEquipos
        );

        // =========================================
        // EVENTO SELECT SERIAL
        // =========================================

        const selectManual =
            document.getElementById(
                "equipoManualRequiereSerial"
            );

        const serialManualInput =
            document.getElementById(
                "equipoSerialNumberManual"
            );

        selectManual.addEventListener(
            "change",
            () => {

                requiereSerialManual =
                    selectManual.value === "si";

                serialManualInput.disabled =
                    !requiereSerialManual;

                serialManualInput.required =
                    requiereSerialManual;

                if (!requiereSerialManual) {

                    serialManualInput.value = "";

                }

            }
        );

        // =========================================
        // VOLVER AL CATÁLOGO
        // =========================================

        const btnVolverEquipoCatalogo =
            document.getElementById(
                "btnVolverEquipoCatalogo"
            );

        btnVolverEquipoCatalogo.addEventListener(
            "click",
            () => {

                equipoManual = false;
                equipoSeleccionado = null;
                requiereSerialManual = false;

                contenedorManual.classList.add(
                    "d-none"
                );

                equipoInput.value = "";

                equipoInput.placeholder =
                    "Buscar equipo o Part Number";

                const partNumberInput =
                    document.getElementById(
                        "equipoPartNumber"
                    );

                const serialNumberInput =
                    document.getElementById(
                        "equipoSerialNumber"
                    );

                partNumberInput.value = "";
                partNumberInput.readOnly = true;

                serialNumberInput.value = "";
                serialNumberInput.disabled = true;
                serialNumberInput.required = false;
                serialNumberInput.placeholder =
                    "Serial Number";

                serialManualInput.value = "";
                serialManualInput.disabled = true;
                serialManualInput.required = false;

                selectManual.value = "";

                renderEquiposDropdown("");

                equipoInput.focus();

            }
        );
    }

    // =========================================
    // REINICIAR MODO MANUAL
    // =========================================

    const selectManual =
        document.getElementById(
            "equipoManualRequiereSerial"
        );

    const serialManualInput =
        document.getElementById(
            "equipoSerialNumberManual"
        );

    selectManual.value = "";

    serialManualInput.value = "";
    serialManualInput.disabled = true;
    serialManualInput.required = false;

    // =========================================
    // MOSTRAR
    // =========================================

    contenedorManual.classList.remove(
        "d-none"
    );

    equipoDropdown.classList.remove(
        "show"
    );

    equipoInput.focus();
}

// ===============================
// SELECCIONAR EQUIPO
// ===============================

function seleccionarEquipo(
    equipo
) {

    equipoManual = false;
    requiereSerialManual = false;

    equipoSeleccionado =
        equipo;


    // ===============================
    // MOSTRAR SOLO NOMBRE
    // ===============================

    equipoInput.value =
        equipo.nombre || "";


    // ===============================
    // COLOCAR PART NUMBER
    // ===============================

    const partNumberInput =
        document.getElementById(
            "equipoPartNumber"
        );

    partNumberInput.value =
        equipo.partNumber || "";


    // ===============================
    // SERIAL NUMBER
    // ===============================

    const serialNumberInput =
        document.getElementById(
            "equipoSerialNumber"
        );


    const tieneSerial =
        equipo.tieneSerial === true ||
        equipo.tieneSerial === "true";


    if (tieneSerial) {

        serialNumberInput.disabled =
            false;

        serialNumberInput.required =
            true;

        serialNumberInput.placeholder =
            "Serial Number (obligatorio)";

    } else {

        serialNumberInput.disabled =
            true;

        serialNumberInput.required =
            false;

        serialNumberInput.value = "";

        serialNumberInput.placeholder =
            "No aplica";

    }


    // ===============================
    // OCULTAR DROPDOWN
    // ===============================

    equipoDropdown.classList.remove(
        "show"
    );

    const contenedorManual = document.getElementById("equipoManualContainer");

    if (contenedorManual) {
        contenedorManual.classList.add(
            "d-none"
        );
    }

    equipoInput.placeholder = "Buscar equipo";

}


// ===============================
// BUSCADOR
// ===============================

equipoInput?.addEventListener(
    "focus",
    () => {

        if (equipoManual) {
            return;
        }

        renderEquiposDropdown(
            equipoInput.value
        );

    }
);


equipoInput?.addEventListener(
    "input",
    () => {

        equipoSeleccionado = null;

        // Si está ingresando manualmente,
        // conservar el modo manual.

        if (equipoManual) {
            return;
        }

        document.getElementById(
            "equipoPartNumber"
        ).value = "";

        const serialNumberInput =
            document.getElementById(
                "equipoSerialNumber"
            );

        serialNumberInput.value = "";

        serialNumberInput.disabled =
            true;

        serialNumberInput.required =
            false;

        renderEquiposDropdown(
            equipoInput.value
        );
    }
);


// ===============================
// AGREGAR EQUIPO
// ===============================

document
    .getElementById(
        "btnAgregarEquipo"
    )
    ?.addEventListener(
        "click",
        () => {

            const partNumberInput =
                document.getElementById(
                    "equipoPartNumber"
                );

            const serialNumberInput =
                document.getElementById(
                    "equipoSerialNumber"
                );

            // ===============================
            // EQUIPO MANUAL
            // ===============================

            if (equipoManual) {

                const nombre =
                    equipoInput.value.trim();

                const partNumber =
                    partNumberInput?.value.trim() || "";

                const selectorSerial =
                    document.getElementById(
                        "equipoManualRequiereSerial"
                    );

                const serialNumberInput =
                    document.getElementById(
                        "equipoSerialNumberManual"
                    );

                const serialNumber =
                    serialNumberInput?.value.trim() || "";

                if (!nombre) {

                    return mostrarError(
                        "Ingrese el nombre del equipo"
                    );

                }

                if (!partNumber) {

                    return mostrarError(
                        "Ingrese el Part Number del equipo"
                    );

                }

                if (
                    !selectorSerial ||
                    !selectorSerial.value
                ) {

                    return mostrarError(
                        "Indique si el equipo requiere Serial Number"
                    );

                }

                const requiereSerial =
                    selectorSerial.value === "si";

                if (
                    requiereSerial &&
                    !serialNumber
                ) {

                    return mostrarError(
                        "Debe ingresar el Serial Number del equipo"
                    );

                }

                // ===============================
                // AGREGAR EQUIPO MANUAL
                // ===============================

                equiposAgregados.push({

                    nombre,

                    partNumber,

                    serialNumber:
                        requiereSerial
                            ? serialNumber
                            : "",

                    equipoManual: true,

                    requiereSerialNumber:
                        requiereSerial
                });

            } else {

                // ===============================
                // EQUIPO DEL CATÁLOGO
                // ===============================

                if (!equipoSeleccionado) {

                    return mostrarError(
                        "Seleccione un equipo"
                    );

                }

                const tieneSerial =
                    equipoSeleccionado.tieneSerial === true ||
                    equipoSeleccionado.tieneSerial === "true";

                const serialNumber =
                    serialNumberInput.value.trim();

                // ===============================
                // VALIDAR SERIAL
                // ===============================

                if (
                    tieneSerial &&
                    !serialNumber
                ) {

                    return mostrarError(
                        "Debe ingresar el Serial Number del equipo"
                    );

                }

                // ===============================
                // AGREGAR
                // ===============================

                equiposAgregados.push({

                    nombre:
                        equipoSeleccionado.nombre,

                    partNumber:
                        equipoSeleccionado.partNumber || "",

                    serialNumber:
                        tieneSerial
                            ? serialNumber
                            : "",

                    equipoManual: false

                });
            }

            // ===============================
            // RENDER
            // ===============================

            renderEquipos();

            // ===============================
            // LIMPIAR
            // ===============================

            equipoSeleccionado =
                null;

            equipoManual =
                false;

            requiereSerialManual =
                false;

            equipoInput.value =
                "";

            equipoInput.placeholder =
                "Buscar equipo";

            if (partNumberInput) {
                partNumberInput.value =
                    "";
            }

            if (serialNumberInput) {

                serialNumberInput.value =
                    "";

                serialNumberInput.disabled =
                    true;

                serialNumberInput.required =
                    false;

                serialNumberInput.placeholder =
                    "Serial Number";
            }

            const serialManualInput =
                document.getElementById(
                    "equipoSerialNumberManual"
                );

            if (serialManualInput) {

                serialManualInput.value = "";

                serialManualInput.disabled = true;

                serialManualInput.required = false;

            }

            const contenedorManual =
                document.getElementById(
                    "equipoManualContainer"
                );

            if (contenedorManual) {

                contenedorManual.classList.add(
                    "d-none"
                );

                const selector =
                    document.getElementById(
                        "equipoManualRequiereSerial"
                    );

                if (selector) {
                    selector.value = "";
                }
            }

            // ===============================
            // GUARDAR BORRADOR
            // ===============================

            const user =
                getUsuario();

            if (user) {

                estadoFormulario =
                    obtenerEstadoFormulario();

                guardarBorrador(
                    estadoFormulario,
                    user
                );
            }
        }
    );


// ===============================
// RENDER EQUIPOS AGREGADOS
// ===============================

function renderEquipos() {

    listaEquipos.innerHTML =

        equiposAgregados

            .map(

                (e, i) => `

                    <div
                        class="border p-2 mb-2 d-flex justify-content-between"
                    >

                        <div>

                            <strong>
                                ${e.nombre}
                            </strong>

                            |

                            PN:
                            ${e.partNumber || "-"}

                            |

                            SN:
                            ${e.serialNumber || "-"}

                            ${
                                e.equipoManual === true
                                    ? `
                                        <span
                                            class="ms-2 text-secondary"
                                            title="Equipo ingresado manualmente"
                                        >
                                            ⓘ
                                        </span>
                                    `
                                    : ""
                            }

                        </div>

                        <div class="d-flex gap-2">

                            ${
                                e.equipoManual === true
                                    ? `
                                        <button
                                            type="button"
                                            onclick="editarEquipo(${i})"
                                            class="btn btn-warning btn-sm"
                                            title="Editar equipo"
                                        >
                                            ✏️
                                        </button>
                                    `
                                    : ""
                            }

                            <button
                                type="button"
                                onclick="eliminarEquipo(${i})"
                                class="btn btn-danger btn-sm"
                                title="Eliminar equipo"
                            >
                                X
                            </button>

                        </div>

                    </div>

                `

            )

            .join("");
}

// ===============================
// EDITAR EQUIPOS AGREGADOS MANUALMENTE
// ===============================

window.editarEquipo = (i) => {

    const equipo = equiposAgregados[i];

    if (!equipo || equipo.equipoManual !== true) {
        return;
    }

    equipoManual = true;
    equipoSeleccionado = null;

    // =========================================
    // ACTIVAR MODO MANUAL
    // =========================================

    activarEquipoManual();

    // =========================================
    // CARGAR NOMBRE
    // =========================================

    equipoInput.value =
        equipo.nombre || "";

    equipoInput.placeholder =
        "Ingrese nombre del equipo";

    // =========================================
    // CARGAR PART NUMBER
    // =========================================

    const partNumberInput =
        document.getElementById(
            "equipoPartNumber"
        );

    partNumberInput.value =
        equipo.partNumber || "";

    partNumberInput.readOnly = false;

    // =========================================
    // CARGAR REQUIERE SERIAL
    // =========================================

    const selectManual =
        document.getElementById(
            "equipoManualRequiereSerial"
        );

    const serialManualInput =
        document.getElementById(
            "equipoSerialNumberManual"
        );

    const requiereSerial =
        equipo.requiereSerialNumber === true;

    selectManual.value =
        requiereSerial
            ? "si"
            : "no";

    requiereSerialManual =
        requiereSerial;

    // =========================================
    // CARGAR SERIAL NUMBER
    // =========================================

    serialManualInput.disabled =
        !requiereSerial;

    serialManualInput.required =
        requiereSerial;

    serialManualInput.value =
        equipo.serialNumber || "";

    // =========================================
    // QUITAR DE LA LISTA
    // =========================================

    equiposAgregados.splice(i, 1);

    renderEquipos();

    equipoInput.focus();
};

// ===============================
// ELIMINAR EQUIPO
// ===============================

window.eliminarEquipo =
(i) => {

    equiposAgregados.splice(
        i,
        1
    );

    renderEquipos();

    const user =
        getUsuario();

    if (user) {

        estadoFormulario =
            obtenerEstadoFormulario();

        guardarBorrador(
            estadoFormulario,
            user
        );

    }

};

// ===============================
// MATERIALES
// ===============================
document.getElementById("btnAgregarMaterial")?.addEventListener("click", () => {

    const nombre =
        materialSelect.value;

    if (!nombre) {
        return mostrarError("Seleccione material");
    }

    materialesAgregados.push({
        nombre,
        tipo:
            document.getElementById("materialTipo").value,
        medida:
            document.getElementById("materialMedida").value,
        cantidad:
            document.getElementById("materialCantidad").value || "1"
    });

    renderMateriales();

    materialSelect.value = "";
    document.getElementById("materialTipo").value = "";
    document.getElementById("materialMedida").value = "";
    document.getElementById("materialCantidad").value = "";

    const user = getUsuario();

    if(user){

        estadoFormulario =
            obtenerEstadoFormulario();

        guardarBorrador(
            estadoFormulario,
            user
        );

    }
});

function renderMateriales() {

    listaMateriales.innerHTML = materialesAgregados.map((m, i) => `
        <div class="border p-2 mb-2 d-flex justify-content-between">
            <div>
                <strong>${m.nombre}</strong>
                | ${m.tipo || "-"}
                | ${m.medida || "-"}
                | ${m.cantidad}
            </div>
            <button onclick="eliminarMaterial(${i})" class="btn btn-danger btn-sm">X</button>
        </div>
    `).join("");
}

window.eliminarMaterial = (i) => {

    materialesAgregados.splice(i, 1);

    renderMateriales();

    const user = getUsuario();

    if(user){

        estadoFormulario =
            obtenerEstadoFormulario();

        guardarBorrador(
            estadoFormulario,
            user
        );

    }
};

// ===============================
// ACTIVIDADES
// ===============================

function renderActividadesDropdown(
    filtro = ""
) {

    tipoActividadDropdown.innerHTML = "";

    if (!Array.isArray(tipos)) {
        return;
    }

    const texto =
        filtro
            .trim()
            .toLowerCase();

    const resultados =
        tipos.filter(t =>
            t.nombre
                .toLowerCase()
                .includes(texto)
        );

    if (resultados.length === 0) {

        tipoActividadDropdown.innerHTML = `
            <div class="selector-empty">
                No encontrado
            </div>
        `;

        tipoActividadDropdown.classList.add(
            "show"
        );

        return;
    }

    resultados.forEach(
        (actividad, index) => {

            const id =
                `actividad_${index}_${actividad.nombre
                    .replace(/\s+/g, "_")
                    .replace(/[^\w-]/g, "")}`;

            const seleccionado =
                actividadesSeleccionadas.includes(
                    actividad.nombre
                );

            const item =
                document.createElement(
                    "div"
                );

            item.className =
                "selector-option";

            item.innerHTML = `
                <input
                    type="checkbox"
                    id="${id}"
                    value="${actividad.nombre}"
                    ${seleccionado ? "checked" : ""}
                >

                <label for="${id}">
                    ${actividad.nombre}
                </label>
            `;

            const checkbox =
                item.querySelector(
                    "input"
                );

            checkbox.addEventListener(
                "change",
                () => {

                    if (checkbox.checked) {

                        if (
                            !actividadesSeleccionadas.includes(
                                actividad.nombre
                            )
                        ) {

                            actividadesSeleccionadas.push(
                                actividad.nombre
                            );

                        }

                    } else {

                        actividadesSeleccionadas =
                            actividadesSeleccionadas.filter(
                                nombre =>
                                    nombre !==
                                    actividad.nombre
                            );

                    }

                    window.actividadesSeleccionadas =
                        actividadesSeleccionadas;

                    renderActividades();

                    tipoActividadInput.value =
                        "";

                    renderActividadesDropdown(
                        ""
                    );

                    guardarBorradorActual();

                }
            );

            tipoActividadDropdown.appendChild(
                item
            );

        }
    );

    tipoActividadDropdown.classList.add(
        "show"
    );
}


function renderActividades() {

    listaActividades.innerHTML =
        actividadesSeleccionadas.map(
            (actividad, index) => `

                <div class="
                    seleccion-item
                ">

                    <span>
                        ${actividad}
                    </span>

                    <button
                        type="button"
                        class="btn btn-danger btn-sm"
                        onclick="eliminarActividad(${index})"
                    >
                        X
                    </button>

                </div>
            `
        ).join("");
}


window.eliminarActividad =
(index) => {

    actividadesSeleccionadas.splice(
        index,
        1
    );

    window.actividadesSeleccionadas =
        actividadesSeleccionadas;

    renderActividades();

    renderActividadesDropdown(
        tipoActividadInput.value
    );

    guardarBorradorActual();
};

// ===============================
// SUBMIT
// ===============================
form?.addEventListener("submit", async (e) => {

    e.preventDefault();

    const errorValidacion = validarFormulario({

        archivosEvidencia: evidenciasSeleccionadas,

        nombreProyecto,

        equiposAgregados,
        materialesAgregados

    });

    if (errorValidacion) {

        mostrarError(errorValidacion);

        return;
    }

    try {

        mostrarCarga();

        const cliente = {
            seleccionado: clienteSelect.value || null
        }

        const proyecto = {
            seleccionado: document.getElementById("nombreProyecto")?.value || null,
        };

        const personal = {
            seleccionados:
                personalSeleccionado
        };

        const actividades =
            actividadesSeleccionadas;

        /* ====================Ayúa===================== */
        /* SUBIR EVIDENCIAS A CLOUDINARY  */
        /* ========================================= */

        const evidenciasSubidas = [];

        for (const fileOriginal of evidenciasSeleccionadas) {

        const file =
            await comprimirImagen(
                fileOriginal
            );

        const formData =
            new FormData();

        formData.append(
            "file",
            file
        );

        formData.append(
            "upload_preset",
            "h0dwfu9m"
        );

        const res =
            await fetch(
                "https://api.cloudinary.com/v1_1/dtftamamc/image/upload",
                {
                    method: "POST",
                    body: formData
                }
            );

        const data =
            await res.json();

        if (data.secure_url) {

            evidenciasSubidas.push({

                url: data.secure_url,

                public_id: data.public_id

            });

        }

        }

        const siteSeleccionado = todosLosSites.find(
            s => s.codigo === siteSelect.value
        );

        const siteManualNombre = document.getElementById("siteManualNombre")?.value.trim() || "";

        /* ========================================= */
        /* DATA FINAL */
        /* ========================================= */

        const data = {
            usuario: `${usuarioAutenticado?.nombres || ""} ${usuarioAutenticado?.apellidos || ""}`.trim() || usuarioAutenticado?.usuario || "anonimo",

            fecha: document.getElementById("fechaActividad")?.value || null,

            horaInicio: `${document.getElementById("horaInicioHora")?.value || ""}:${document.getElementById("horaInicioMinuto")?.value || ""} ${document.getElementById("horaInicioPeriodo")?.value || ""}`,

            horaFin: `${document.getElementById("horaFinHora")?.value || ""}:${document.getElementById("horaFinMinuto")?.value || ""} ${document.getElementById("horaFinPeriodo")?.value || ""}`,

            cliente,
            proyecto,
            personal,

            actividades,

            site: siteManual
                ? {
                    codigo: "",
                    nombre: siteManualNombre,
                    clienteNombre: cliente
                }
                : siteSeleccionado
                    ? {
                        codigo: siteSeleccionado.codigo,
                        nombre: siteSeleccionado.nombre,
                        clienteNombre: siteSeleccionado.clienteNombre
                    }
                    : null,

            siteManual: siteManual,

            descripcion: document.getElementById("descripcion")?.value || null,

            equipos: equiposAgregados || [],
            materiales: materialesAgregados || [],

            culminado: document.querySelector("input[name='culminado']:checked")?.value || null,

            avance: document.getElementById("avance")?.value || null,
            pendientes: document.getElementById("pendientes")?.value || null,

            evidencias: evidenciasSubidas,

            createdAt: new Date()
        };

        await guardarActividad(data);

        // ===============================
        // ENVIAR NOTIFICACIÓN
        // ===============================

        await enviarNotificacionActividad(
            data
        );

        const user = getUsuario();

        if (user) {
            eliminarBorrador(user);
        }

        ocultarCarga();

        form.reset();


        // ===============================
        // LIMPIAR ESTADOS INTERNOS
        // ===============================

        equiposAgregados = [];

        materialesAgregados = [];

        evidenciasSeleccionadas = [];

        personalSeleccionado = [];

        window.personalSeleccionado =
            personalSeleccionado;

        actividadesSeleccionadas = [];

        window.actividadesSeleccionadas =
            actividadesSeleccionadas;


        // ===============================
        // LIMPIAR VISTA
        // ===============================

        renderPersonal();

        renderEquipos();
        renderMateriales();
        renderEvidencias();

        renderActividades();

        // ===============================
        // LIMPIAR AUTOCOMPLETE PERSONAL
        // ===============================

        personalInput.value = "";

        personalDropdown.innerHTML = "";

        personalDropdown.classList.remove("show");

        tipoActividadInput.value = "";

        tipoActividadDropdown.innerHTML = "";

        tipoActividadDropdown.classList.remove("show");

        // ===============================
        // Limpiar listas dinámicas
        // ===============================

        siteSelect.innerHTML = `
            <option value="">
                Seleccione un cliente primero
            </option>
        `;

        proyectoContainer.classList.add("d-none");

        avanceSection.classList.add("d-none");

        const resultado = await Swal.fire({
            icon: "success",
            title: "Actividad registrada",
            text: "La actividad se registró correctamente.",
            confirmButtonText: "OK",
            allowOutsideClick: false,
            allowEscapeKey: false
        });

        if (resultado.isConfirmed) {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        }

    } catch (err) {
        ocultarCarga();
        mostrarError("Error al registrar");
        console.error(err);
    }
});


// ===============================
// INIT
// ===============================
async function init() {

    try {

        const sesion =
            await validarSesion("usuario");

        if (!sesion) {
            return;
        }

        usuarioAutenticado = sesion;

        console.log(
            "Usuario autenticado:",
            usuarioAutenticado
        );

        mostrarCarga();

        personal = obtenerCache("personal");
        clientes = obtenerCache("clientes");
        tipos = obtenerCache("tiposActividad");
        equipos = obtenerCache("equipos");
        materiales = obtenerCache("materiales");
        proyectos = obtenerCache("proyectos");
        sites = obtenerCache("sites");

        if (
            !Array.isArray(personal) ||
            !Array.isArray(clientes) ||
            !Array.isArray(tipos) ||
            !Array.isArray(equipos) ||
            !Array.isArray(materiales) ||
            !Array.isArray(proyectos) ||
            !Array.isArray(sites)
        ) {

            [
                personal,
                clientes,
                tipos,
                equipos,
                materiales,
                proyectos,
                sites
            ] = await Promise.all([

                obtenerPersonal(),
                obtenerClientes(),
                obtenerTiposActividad(),
                obtenerEquipos(),
                obtenerMateriales(),
                obtenerProyecto(),
                obtenerSites()

            ]);

            guardarCache(
                "personal",
                personal
            );

            guardarCache(
                "clientes",
                clientes
            );

            guardarCache(
                "tiposActividad",
                tipos
            );

            guardarCache(
                "equipos",
                equipos
            );

            guardarCache(
                "materiales",
                materiales
            );

            guardarCache(
                "proyectos",
                proyectos
            );

            guardarCache(
                "sites",
                sites
            );
        }

        todosLosSites = sites;

        clienteSelect.innerHTML =
            `<option value="">
                Seleccione un cliente
            </option>` +

            clientes.map(c =>
                `<option value="${c.nombre}">
                    ${c.nombre}
                </option>`
            ).join("");

        tipoActividadDropdown.innerHTML =
            tipos.map(t => `
                <div class="actividad-option">

                    <input
                        type="checkbox"
                        value="${t.nombre}"
                        id="actividad_${t.nombre.replace(/\s+/g, "_")}"
                    >

                    <label
                        for="actividad_${t.nombre.replace(/\s+/g, "_")}"
                    >
                        ${t.nombre}
                    </label>

                </div>
            `).join("");

        tipoActividadInput.addEventListener(
            "focus",
            () => {

                renderActividadesDropdown(
                    tipoActividadInput.value
                );

            }
        );


        tipoActividadInput.addEventListener(
            "input",
            () => {

                renderActividadesDropdown(
                    tipoActividadInput.value
                );

            }
        );

        // SITES

        siteSelect.innerHTML = `
            <option value="">
                Seleccione un cliente primero
            </option>
        `;

            equipos
                .map(
                    e => `
                        <option value="${e.nombre}">
                            ${e.nombre}
                        </option>
                    `
                )
                .join("");

        materialSelect.innerHTML =
            `<option value="">
                Seleccione un material
            </option>` +

            materiales
                .map(
                    m => `
                        <option value="${m.nombre}">
                            ${m.nombre}
                        </option>
                    `
                )
                .join("");

        nombreProyecto.innerHTML = `
            <option value="">
                Seleccione proyecto
            </option>
        `;

        proyectoContainer.classList.add("d-none");

        initClienteLogic();
        inicializarSiteManual();
        restaurarBorrador();

        window.addEventListener(
            "beforeunload",
            () => {

                /*
                * Si el usuario está cerrando sesión,
                * NO debemos volver a guardar el borrador.
                */

                if (window.sesionCerrando) {
                    return;
                }


                const user =
                    getUsuario();


                if (user) {

                    guardarBorrador(
                        obtenerEstadoFormulario(),
                        user
                    );
                }
            }
        );

        document.addEventListener("input", () => {

            const user = getUsuario();

            if (!user) return;

            estadoFormulario = obtenerEstadoFormulario();
            guardarBorrador(estadoFormulario, user);
        });

        document.addEventListener(
            "click",
            (e) => {

                // PERSONAL

                if (
                    !personalInput.contains(e.target) &&
                    !personalDropdown.contains(e.target)
                ) {

                    personalDropdown.classList.remove(
                        "show"
                    );

                }


                // TIPO DE ACTIVIDAD

                if (
                    !tipoActividadInput.contains(e.target) &&
                    !tipoActividadDropdown.contains(e.target)
                ) {

                    tipoActividadDropdown.classList.remove(
                        "show"
                    );

                }

                // EQUIPOS

                if (
                    !equipoInput.contains(e.target) &&
                    !equipoDropdown.contains(e.target)
                ) {

                    equipoDropdown.classList.remove(
                        "show"
                    );

                }

            }
        );

        setInterval(() => {

            const user = getUsuario();

            if (!user) return;

            if (Object.keys(estadoFormulario).length > 0) {
                guardarBorrador(estadoFormulario, user);
            }

        }, 10000);

        ocultarCarga();

    } catch (e) {
        ocultarCarga();
        mostrarError("Error init");
        console.error(e);
    }
}

init();