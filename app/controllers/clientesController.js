import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

import {

    obtenerClientesModel,
    crearClienteModel,
    actualizarClienteModel,
    eliminarClienteModel

} from "../models/clienteModel.js";

import {

    obtenerProyectosModel,
    crearProyectoModel,
    actualizarProyectoModel,
    eliminarProyectoModel

} from "../models/proyectoModel.js";

import {

    obtenerSitesModel,
    crearSiteModel,
    actualizarSiteModel,
    eliminarSiteModel

} from "../models/siteModel.js";

import {
    renderClientes
} from "../views/clienteView.js";

const viewContainer =
    document.getElementById(
        "viewContainer"
    );

let clientes = [];

let proyectos = [];

let sites = [];

/* ========================================= */
/* CARGAR */
/* ========================================= */

const cargarClientes = async () => {

    clientes =
        await obtenerClientesModel();

    proyectos =
        await obtenerProyectosModel();

    sites =
        await obtenerSitesModel();

    clientes.sort((a, b) =>
        a.nombre.localeCompare(
            b.nombre,
            "es",
            {
                sensitivity: "base"
            }
        )
    );

    viewContainer.innerHTML =
        renderClientes(
            clientes,
            proyectos,
            sites
        );

    activarEventos();
};

/* ========================================= */
/* EVENTOS */
/* ========================================= */

const activarEventos = () => {

    /* ===================================== */
    /* NUEVO CLIENTE */
    /* ===================================== */

    document
        .getElementById("btnNuevoCliente")
        ?.addEventListener(
            "click",
            modalCrearCliente
        );

    /* ===================================== */
    /* EDITAR CLIENTE */
    /* ===================================== */

    document
        .querySelectorAll(".btnEditarCliente")
        .forEach(btn => {

            btn.addEventListener(
                "click",
                () => {

                    const item =
                        clientes.find(
                            c =>
                                c.id ===
                                btn.dataset.id
                        );

                    if (item) {

                        modalEditarCliente(
                            item
                        );

                    }

                }
            );

        });

    /* ===================================== */
    /* ELIMINAR CLIENTE */
    /* ===================================== */

    document
        .querySelectorAll(".btnEliminarCliente")
        .forEach(btn => {

            btn.addEventListener(
                "click",
                async () => {

                    const result =
                        await Swal.fire({

                            icon: "warning",

                            title: "Eliminar",

                            text:
                                "¿Desea eliminar este cliente?",

                            showCancelButton: true

                        });

                    if (!result.isConfirmed)
                        return;

                    try {

                        Swal.fire({

                            title: "Eliminando",

                            text:
                                "Procesando solicitud...",

                            allowOutsideClick: false,

                            didOpen: () => {

                                Swal.showLoading();

                            }

                        });

                        await eliminarClienteModel(
                            btn.dataset.id
                        );

                        Swal.fire({

                            icon: "success",

                            title:
                                "Cliente eliminado",

                            timer: 1500,

                            showConfirmButton: false

                        });

                        cargarClientes();

                    } catch (error) {

                        console.error(error);

                        Swal.fire({

                            icon: "error",

                            title: "Error",

                            text:
                                "No se pudo eliminar el cliente"

                        });

                    }

                }
            );

        });

    /* ===================================== */
    /* GESTIONAR PROYECTOS */
    /* ===================================== */

    document
        .querySelectorAll(
            ".btnGestionarProyectos"
        )
        .forEach(btn => {

            btn.addEventListener(
                "click",
                () => {

                    gestionarProyectos(
                        btn.dataset.cliente
                    );

                }
            );

        });

    /* ===================================== */
    /* GESTIONAR SITES */
    /* ===================================== */

    document
        .querySelectorAll(
            ".btnGestionarSites"
        )
        .forEach(btn => {

            btn.addEventListener(
                "click",
                () => {

                    gestionarSites(
                        btn.dataset.cliente
                    );

                }
            );

        });

};

/* ========================================= */
/* CREAR CLIENTE */
/* ========================================= */

const modalCrearCliente = async () => {

    const result =
        await Swal.fire({

            title: "Nuevo Cliente",

            width: "650px",

            confirmButtonText: "Guardar",

            cancelButtonText: "Cancelar",

            showCancelButton: true,

            html: `

                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                RUC
                            </label>

                            <input
                                id="swalRuc"
                                class="form-control"
                                maxlength="11"
                                placeholder="Opcional"
                            >

                        </div>

                        <div class="col-md-12">

                            <label class="form-label fw-semibold">
                                Nombre de la Empresa
                            </label>

                            <input
                                id="swalNombre"
                                class="form-control"
                                placeholder="Empresa SAC"
                            >

                        </div>

                    </div>

                </div>

            `,

            focusConfirm: false,

            preConfirm: () => {

                const nombre =
                    document
                        .getElementById("swalNombre")
                        .value
                        .trim();

                const ruc =
                    document
                        .getElementById("swalRuc")
                        .value
                        .trim();

                if (!nombre) {

                    Swal.showValidationMessage(
                        "Ingrese el nombre del cliente"
                    );

                    return false;

                }

                return {

                    nombre:
                        nombre.toUpperCase(),

                    ruc

                };

            }

        });

    if (!result.isConfirmed)
        return;

    try {

        Swal.fire({

            title: "Guardando",

            text:
                "Registrando cliente...",

            allowOutsideClick: false,

            didOpen: () => {

                Swal.showLoading();

            }

        });

        await crearClienteModel(
            result.value
        );

        Swal.fire({

            icon: "success",

            title:
                "Cliente registrado",

            text:
                result.value.nombre,

            timer: 1500,

            showConfirmButton: false

        });

        cargarClientes();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text:
                "No se pudo registrar el cliente"

        });

    }

};

/* ========================================= */
/* EDITAR CLIENTE */
/* ========================================= */

const modalEditarCliente = async (
    item
) => {

    const result =
        await Swal.fire({

            title: "Editar Cliente",

            width: "650px",

            confirmButtonText:
                "Guardar Cambios",

            cancelButtonText:
                "Cancelar",

            showCancelButton: true,

            html: `

                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                RUC
                            </label>

                            <input
                                id="editRuc"
                                class="form-control"
                                value="${item.ruc || ""}"
                                placeholder="Opcional"
                            >

                        </div>

                        <div class="col-md-12">

                            <label class="form-label fw-semibold">
                                Nombre de la Empresa
                            </label>

                            <input
                                id="editNombre"
                                class="form-control"
                                value="${item.nombre || ""}"
                                placeholder="Empresa SAC"
                            >

                        </div>

                    </div>

                </div>

            `,

            focusConfirm: false,

            preConfirm: () => {

                const nombre =
                    document
                        .getElementById("editNombre")
                        .value
                        .trim();

                const ruc =
                    document
                        .getElementById("editRuc")
                        .value
                        .trim();

                if (!nombre) {

                    Swal.showValidationMessage(
                        "Ingrese el nombre del cliente"
                    );

                    return false;

                }

                return {

                    nombre:
                        nombre.toUpperCase(),

                    ruc

                };

            }

        });

    if (!result.isConfirmed)
        return;

    try {

        Swal.fire({

            title: "Actualizando",

            text:
                "Guardando cambios...",

            allowOutsideClick: false,

            didOpen: () => {

                Swal.showLoading();

            }

        });

        await actualizarClienteModel(

            item.id,

            result.value

        );

        Swal.fire({

            icon: "success",

            title:
                "Cliente actualizado",

            timer: 1500,

            showConfirmButton: false

        });

        cargarClientes();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text:
                "No se pudo actualizar el cliente"

        });

    }

};

/* ========================================= */
/* GESTIONAR PROYECTOS */
/* ========================================= */

const gestionarProyectos = async (
    cliente
) => {

    try {

        const proyectosActualizados =
            await obtenerProyectosModel();

        const proyectosCliente =
            proyectosActualizados.filter(
                p =>
                    p.cliente === cliente
            );

        await Swal.fire({

            title:
                `Proyectos de ${cliente}`,

            width: "700px",

            html: `

                <div class="text-start">

                    <div class="d-flex justify-content-between align-items-center mb-3">

                        <h6 class="m-0">
                            Proyectos registrados
                        </h6>

                        <button
                            id="btnNuevoProyecto"
                            class="btn btn-primary btn-sm"
                        >
                            + Nuevo proyecto
                        </button>

                    </div>

                    ${
                        proyectosCliente.length

                        ?

                        proyectosCliente.map(
                            p => `

                            <div
                                class="border rounded p-2 mb-2 d-flex justify-content-between align-items-center"
                            >

                                <span>
                                    ${p.nombre}
                                </span>

                                <div>

                                    <button
                                        class="btn btn-warning btn-sm btnEditarProyecto"
                                        data-id="${p.id}"
                                    >
                                        ✏️
                                    </button>

                                    <button
                                        class="btn btn-danger btn-sm btnEliminarProyecto"
                                        data-id="${p.id}"
                                    >
                                        🗑️
                                    </button>

                                </div>

                            </div>

                        `
                        ).join("")

                        :

                        `

                            <div class="text-center text-muted py-4">

                                No hay proyectos registrados

                            </div>

                        `
                    }

                </div>

            `,

            didOpen: () => {

                document
                    .getElementById(
                        "btnNuevoProyecto"
                    )
                    ?.addEventListener(
                        "click",
                        () => {

                            Swal.close();

                            modalNuevoProyecto(
                                cliente
                            );

                        }
                    );

                document
                    .querySelectorAll(
                        ".btnEditarProyecto"
                    )
                    .forEach(btn => {

                        btn.addEventListener(
                            "click",
                            () => {

                                const proyecto =
                                    proyectosCliente.find(
                                        p =>
                                            p.id ===
                                            btn.dataset.id
                                    );

                                if (proyecto) {

                                    Swal.close();

                                    modalEditarProyecto(
                                        proyecto
                                    );

                                }

                            }
                        );

                    });

                document
                    .querySelectorAll(
                        ".btnEliminarProyecto"
                    )
                    .forEach(btn => {

                        btn.addEventListener(
                            "click",
                            () => {

                                const proyecto =
                                    proyectosCliente.find(
                                        p =>
                                            p.id ===
                                            btn.dataset.id
                                    );

                                if (proyecto) {

                                    Swal.close();

                                    eliminarProyecto(
                                        proyecto,
                                        cliente
                                    );

                                }

                            }
                        );

                    });

            },

            confirmButtonText:
                "Cerrar"

        });

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text:
                "No se pudieron cargar los proyectos"

        });

    }

};

/* ========================================= */
/* NUEVO PROYECTO */
/* ========================================= */

const modalNuevoProyecto = async (
    cliente
) => {

    const result =
        await Swal.fire({

            title: "Nuevo Proyecto",

            input: "text",

            inputLabel:
                `Cliente: ${cliente}`,

            inputPlaceholder:
                "Nombre del proyecto",

            showCancelButton: true,

            confirmButtonText: "Guardar",

            cancelButtonText: "Cancelar",

            inputValidator: (
                value
            ) => {

                if (!value?.trim()) {

                    return "Ingrese un nombre";

                }

            }

        });

    if (!result.isConfirmed)
        return;

    try {

        Swal.fire({

            title: "Guardando",

            text:
                "Registrando proyecto...",

            allowOutsideClick: false,

            didOpen: () => {

                Swal.showLoading();

            }

        });

        await crearProyectoModel({

            cliente,

            nombre:
                result.value
                    .trim()
                    .toUpperCase()

        });

        await Swal.fire({

            icon: "success",

            title:
                "Proyecto creado",

            text:
                result.value
                    .trim()
                    .toUpperCase(),

            timer: 1500,

            showConfirmButton: false

        });

        gestionarProyectos(
            cliente
        );

        cargarClientes();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text:
                "No se pudo crear el proyecto"

        });

    }

};

/* ========================================= */
/* EDITAR PROYECTO */
/* ========================================= */

const modalEditarProyecto = async (
    proyecto
) => {

    const result =
        await Swal.fire({

            title: "Editar Proyecto",

            input: "text",

            inputValue:
                proyecto.nombre,

            showCancelButton: true,

            confirmButtonText:
                "Guardar Cambios",

            cancelButtonText:
                "Cancelar"

        });

    if (!result.isConfirmed)
        return;

    try {

        Swal.fire({

            title: "Actualizando",

            text:
                "Guardando cambios...",

            allowOutsideClick: false,

            didOpen: () => {

                Swal.showLoading();

            }

        });

        await actualizarProyectoModel(

            proyecto.id,

            {

                nombre:
                    result.value
                        .trim()
                        .toUpperCase()

            }

        );

        await Swal.fire({

            icon: "success",

            title:
                "Proyecto actualizado",

            timer: 1500,

            showConfirmButton: false

        });

        gestionarProyectos(
            proyecto.cliente
        );

        cargarClientes();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text:
                "No se pudo actualizar"

        });

    }

};

/* ========================================= */
/* ELIMINAR PROYECTO */
/* ========================================= */

const eliminarProyecto = async (
    proyecto,
    cliente
) => {

    const result =
        await Swal.fire({

            icon: "warning",

            title:
                "Eliminar proyecto",

            text:
                proyecto.nombre,

            showCancelButton: true,

            confirmButtonText:
                "Eliminar",

            cancelButtonText:
                "Cancelar"

        });

    if (!result.isConfirmed)
        return;

    try {

        Swal.fire({

            title: "Eliminando",

            text:
                "Procesando solicitud...",

            allowOutsideClick: false,

            didOpen: () => {

                Swal.showLoading();

            }

        });

        await eliminarProyectoModel(
            proyecto.id
        );

        await Swal.fire({

            icon: "success",

            title:
                "Proyecto eliminado",

            timer: 1500,

            showConfirmButton: false

        });

        gestionarProyectos(
            cliente
        );

        cargarClientes();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text:
                "No se pudo eliminar"

        });

    }

};

/* ========================================= */
/* GESTIONAR SITES */
/* ========================================= */

const gestionarSites = async (
    cliente
) => {

    try {

        const sitesActualizados =
            await obtenerSitesModel();

        const sitesCliente =
            sitesActualizados.filter(
                s =>
                    s.clienteNombre === cliente
            );

        await Swal.fire({

            title:
                `Sites de ${cliente}`,

            width: "800px",

            html: `

                <div class="text-start">

                    <div class="d-flex justify-content-between align-items-center mb-3">

                        <h6 class="m-0">
                            Sites registrados
                        </h6>

                        <button
                            id="btnNuevoSite"
                            class="btn btn-success btn-sm"
                        >
                            + Nuevo site
                        </button>

                    </div>

                    ${
                        sitesCliente.length

                        ?

                        sitesCliente.map(
                            s => `

                            <div
                                class="border rounded p-2 mb-2"
                            >

                                <div class="d-flex justify-content-between align-items-center">

                                    <div>

                                        <strong>
                                            ${s.codigo}
                                        </strong>

                                        <span class="ms-2">
                                            ${s.nombre}
                                        </span>

                                    </div>

                                    <div>

                                        <button
                                            class="btn btn-warning btn-sm btnEditarSite"
                                            data-id="${s.id}"
                                        >
                                            ✏️
                                        </button>

                                        <button
                                            class="btn btn-danger btn-sm btnEliminarSite"
                                            data-id="${s.id}"
                                        >
                                            🗑️
                                        </button>

                                    </div>

                                </div>

                            </div>

                        `
                        ).join("")

                        :

                        `

                            <div class="text-center text-muted py-4">

                                No hay sites registrados

                            </div>

                        `
                    }

                </div>

            `,

            didOpen: () => {

                document
                    .getElementById(
                        "btnNuevoSite"
                    )
                    ?.addEventListener(
                        "click",
                        () => {

                            Swal.close();

                            modalNuevoSite(
                                cliente
                            );

                        }
                    );

                document
                    .querySelectorAll(
                        ".btnEditarSite"
                    )
                    .forEach(btn => {

                        btn.addEventListener(
                            "click",
                            () => {

                                const site =
                                    sitesCliente.find(
                                        s =>
                                            s.id ===
                                            btn.dataset.id
                                    );

                                if (site) {

                                    Swal.close();

                                    modalEditarSite(
                                        site
                                    );

                                }

                            }
                        );

                    });

                document
                    .querySelectorAll(
                        ".btnEliminarSite"
                    )
                    .forEach(btn => {

                        btn.addEventListener(
                            "click",
                            () => {

                                const site =
                                    sitesCliente.find(
                                        s =>
                                            s.id ===
                                            btn.dataset.id
                                    );

                                if (site) {

                                    Swal.close();

                                    eliminarSite(
                                        site,
                                        cliente
                                    );

                                }

                            }
                        );

                    });

            },

            confirmButtonText:
                "Cerrar"

        });

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text:
                "No se pudieron cargar los sites"

        });

    }

};

/* ========================================= */
/* NUEVO SITE */
/* ========================================= */

const modalNuevoSite = async (
    cliente
) => {

    const result =
        await Swal.fire({

            title: "Nuevo Site",

            width: "650px",

            confirmButtonText:
                "Guardar",

            cancelButtonText:
                "Cancelar",

            showCancelButton: true,

            html: `

                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Código
                            </label>

                            <input
                                id="swalCodigo"
                                class="form-control"
                                placeholder="0130012_LM_Pando"
                            >

                        </div>

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Nombre
                            </label>

                            <input
                                id="swalNombre"
                                class="form-control"
                                placeholder="Pando"
                            >

                        </div>

                        <div class="col-md-12">

                            <label class="form-label fw-semibold">
                                Cliente
                            </label>

                            <input
                                class="form-control"
                                value="${cliente}"
                                readonly
                            >

                        </div>

                    </div>

                </div>

            `,

            focusConfirm: false,

            preConfirm: () => {

                const codigo =
                    document
                        .getElementById(
                            "swalCodigo"
                        )
                        .value
                        .trim();

                const nombre =
                    document
                        .getElementById(
                            "swalNombre"
                        )
                        .value
                        .trim();

                if (
                    !codigo ||
                    !nombre
                ) {

                    Swal.showValidationMessage(
                        "Complete todos los campos"
                    );

                    return false;

                }

                return {

                    codigo:
                        codigo.toUpperCase(),

                    nombre:
                        nombre.toUpperCase(),

                    clienteNombre:
                        cliente

                };

            }

        });

    if (!result.isConfirmed)
        return;

    try {

        Swal.fire({

            title: "Guardando",

            text:
                "Registrando site...",

            allowOutsideClick: false,

            didOpen: () => {

                Swal.showLoading();

            }

        });

        await crearSiteModel(
            result.value
        );

        await Swal.fire({

            icon: "success",

            title:
                "Site registrado",

            text:
                result.value.nombre,

            timer: 1500,

            showConfirmButton: false

        });

        gestionarSites(
            cliente
        );

        cargarClientes();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text:
                "No se pudo registrar el site"

        });

    }

};

/* ========================================= */
/* EDITAR SITE */
/* ========================================= */

const modalEditarSite = async (
    item
) => {

    const result =
        await Swal.fire({

            title: "Editar Site",

            width: "650px",

            confirmButtonText:
                "Guardar Cambios",

            cancelButtonText:
                "Cancelar",

            showCancelButton: true,

            html: `

                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Código
                            </label>

                            <input
                                id="editCodigo"
                                class="form-control"
                                value="${item.codigo || ""}"
                            >

                        </div>

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Nombre
                            </label>

                            <input
                                id="editNombre"
                                class="form-control"
                                value="${item.nombre || ""}"
                            >

                        </div>

                        <div class="col-md-12">

                            <label class="form-label fw-semibold">
                                Cliente
                            </label>

                            <input
                                class="form-control"
                                value="${item.clienteNombre || ""}"
                                readonly
                            >

                        </div>

                    </div>

                </div>

            `,

            focusConfirm: false,

            preConfirm: () => {

                const codigo =
                    document
                        .getElementById(
                            "editCodigo"
                        )
                        .value
                        .trim();

                const nombre =
                    document
                        .getElementById(
                            "editNombre"
                        )
                        .value
                        .trim();

                if (
                    !codigo ||
                    !nombre
                ) {

                    Swal.showValidationMessage(
                        "Complete todos los campos"
                    );

                    return false;

                }

                return {

                    codigo:
                        codigo.toUpperCase(),

                    nombre:
                        nombre.toUpperCase(),

                    clienteNombre:
                        item.clienteNombre

                };

            }

        });

    if (!result.isConfirmed)
        return;

    try {

        Swal.fire({

            title: "Actualizando",

            text:
                "Guardando cambios...",

            allowOutsideClick: false,

            didOpen: () => {

                Swal.showLoading();

            }

        });

        await actualizarSiteModel(

            item.id,

            result.value

        );

        await Swal.fire({

            icon: "success",

            title:
                "Site actualizado",

            timer: 1500,

            showConfirmButton: false

        });

        gestionarSites(
            item.clienteNombre
        );

        cargarClientes();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text:
                "No se pudo actualizar el site"

        });

    }

};

/* ========================================= */
/* ELIMINAR SITE */
/* ========================================= */

const eliminarSite = async (
    site,
    cliente
) => {

    const result =
        await Swal.fire({

            icon: "warning",

            title:
                "Eliminar site",

            text:
                `${site.codigo} - ${site.nombre}`,

            showCancelButton: true,

            confirmButtonText:
                "Eliminar",

            cancelButtonText:
                "Cancelar"

        });

    if (!result.isConfirmed)
        return;

    try {

        Swal.fire({

            title: "Eliminando",

            text:
                "Procesando solicitud...",

            allowOutsideClick: false,

            didOpen: () => {

                Swal.showLoading();

            }

        });

        await eliminarSiteModel(
            site.id
        );

        await Swal.fire({

            icon: "success",

            title:
                "Site eliminado",

            timer: 1500,

            showConfirmButton: false

        });

        gestionarSites(
            cliente
        );

        cargarClientes();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text:
                "No se pudo eliminar el site"

        });

    }

};

export {
    cargarClientes
};