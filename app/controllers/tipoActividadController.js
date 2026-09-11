import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

import {

    obtenerTipoActividadModel,
    crearTipoActividadModel,
    actualizarTipoActividadModel,
    eliminarTipoActividadModel

} from "../models/tipoActividadModel.js";

import {
    renderTipoActividad
} from "../views/tipoActividadView.js";

const viewContainer =
    document.getElementById(
        "viewContainer"
    );

let tipoActividad = [];

/* ========================================= */
/* CARGAR */
/* ========================================= */

const cargarTipoActividad = async () => {

    tipoActividad =
        await obtenerTipoActividadModel();

    tipoActividad.sort((a,b) =>
        a.nombre.localeCompare(
            b.nombre,
            "es",
            {
                sensitivity: "base"
            }
        )
    );

    viewContainer.innerHTML =
        renderTipoActividad(tipoActividad);

    activarEventos();
};

/* ========================================= */
/* EVENTOS */
/* ========================================= */

const activarEventos = () => {

    document
        .getElementById("btnNuevoTipoActividad")
        ?.addEventListener(
            "click",
            modalCrearTipoActividad
        );

    document
        .querySelectorAll(".btnEditarTipoActividad")
        .forEach(btn => {
            
            btn.addEventListener(
                "click",
                () => {

                    const item =
                        tipoActividad.find(
                            t => t.id === btn.dataset.id
                        );

                    if (item) {

                        modalEditarTipoActividad(
                            item
                        );
                    }
                }
            );
        });

    document
        .querySelectorAll(".btnEliminarTipoActividad")
        .forEach(btn => {

            btn.addEventListener(
                "click",
                async () => {

                    const result =
                        await Swal.fire({

                            icon: "warning",

                            title: "Eliminar",

                            text: "¿Desea eliminar esta actividad?",

                            showCancelButton: true
                        });

                    if (!result.isConfirmed)
                        return;

                    try {
                        Swal.fire({
                            title: "Eliminando",

                            text: "Procesando solicitud...",

                            allowOutsideClick: false,

                            didOpen: () => {
                                Swal.showLoading();
                            }
                        });

                        await eliminarTipoActividadModel(
                            btn.dataset.id
                        );

                        Swal.fire({

                            icon: "success",

                            title: "Actividad eliminada",

                            timer: 1500,

                            showConfirmButton: false
                        });

                        cargarTipoActividad();

                    } catch (error) {

                        console.error(error);

                        Swal.fire({
                            icon: "error",

                            title: "Error",

                            text: "No se pudo eliminar la actividad"
                        });
                    }
                }
            );
        });
};

/* ========================================= */
/* CREAR */
/* ========================================= */

const modalCrearTipoActividad = async () => {

    const result = 
        await Swal.fire({

            title: "Nuevo Tipo de Actividad",

            width: "650px",

            confirmButtonText: "Guardar",

            cancelButtonText: "Cancelar",

            showCancelButton: true,

            html: `
                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Nombre
                            </label>

                            <input
                                id="swalNombre"
                                class="form-control"
                                placeholder="Tipo de actividad"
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

                if (!nombre) {

                    Swal.showValidationMessage(
                        "Ingrese el nombre de la actividad"
                    );

                    return false;
                }

                return {

                    nombre:
                        nombre
                };
            }
        });

    if (!result.isConfirmed)
        return;

    try {

        Swal.fire({

            title: "Guardando",

            text: "Registrando actividad...",

            allowOutsideClick: false,

            didOpen: () => {
                Swal.showLoading();
            }
        });

        await crearTipoActividadModel(
            result.value
        );

        Swal.fire({
            icon: "success",

            title: "Actividad registrada",

            text: result.value.nombre,

            timer: 1500,

            showConfirmButton: false
        });

        cargarTipoActividad();

    } catch (error) {
        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text: "No se pudo registrar la actividad"
        });
    }
};

/* ========================================= */
/* EDITAR */
/* ========================================= */

const modalEditarTipoActividad = async (item) => {

    const result =
        await Swal.fire({

            title: "Editar Tipo de Actividad",

            width: "650px",

            confirmButtonText: "Guardar cambios",

            cancelButtonText: "Cancelar",

            showCancelButton: true,

            html: `

                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Nombre
                            </label>

                            <input
                                id="editNombre"
                                class="form-control"
                                value="${item.nombre}"
                                placeholder="Tipo de actividad"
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

                if (!nombre) {

                    Swal.showValidationMessage(
                        "Ingrese el nombre de la actividad"
                    );

                    return false;
                }

                return {

                    nombre:
                        nombre
                };
            }
        });

    if (!result.isConfirmed)
        return;

    try {

        Swal.fire({

            title: "Actualizando",

            text: "Guardando cambios...",

            allowOutsideClick: false,

            didOpen: () => {
                Swal.showLoading();
            }
        });

        await actualizarTipoActividadModel(

            item.id,

            result.value

        );

        Swal.fire({
            
            icon: "success",

            title: "Actividad actualizada",

            timer: 1500,

            showConfirmButton: false
        });

        cargarTipoActividad();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text: "No se pudo actualizar la actividad"
        })
    }
};

export {
    cargarTipoActividad
};
