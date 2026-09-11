import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

import {

    obtenerPersonalModel,
    crearPersonalModel,
    actualizarPersonalModel,
    eliminarPersonalModel

} from "../models/personalModel.js";

import {
    renderPersonal
} from "../views/personalView.js";

const viewContainer =
    document.getElementById(
        "viewContainer"
    );

let personal = [];


/* ========================================= */
/* CARGAR */
/* ========================================= */

const cargarPersonal = async () => {

    personal =
        await obtenerPersonalModel();

    personal.sort((a, b) =>
        a.nombre.localeCompare(
            b.nombre,
            "es",
            {
                sensitivity: "base"
            }
        )
    );

    viewContainer.innerHTML =
        renderPersonal(personal);

    activarEventos();
};


/* ========================================= */
/* EVENTOS */
/* ========================================= */

const activarEventos = () => {

    document
        .getElementById("btnNuevoPersonal")
        ?.addEventListener(
            "click",
            modalCrearPersonal
        );

    document
        .querySelectorAll(".btnEditarPersonal")
        .forEach(btn => {

            btn.addEventListener(
                "click",
                () => {

                    const item =
                        personal.find(
                            p => p.id === btn.dataset.id
                        );

                    if (item) {
                        modalEditarPersonal(item);
                    }
                }
            );
        });

    document
        .querySelectorAll(".btnEliminarPersonal")
        .forEach(btn => {

            btn.addEventListener(
                "click",
                async () => {

                    const result =
                        await Swal.fire({

                            icon: "warning",

                            title: "Eliminar",

                            text: "¿Desea eliminar este registro?",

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

                        await eliminarPersonalModel(
                            btn.dataset.id
                        );

                        Swal.fire({

                            icon: "success",

                            title: "Registro eliminado",

                            timer: 1500,

                            showConfirmButton: false
                        });

                        cargarPersonal();

                    } catch (error) {

                        console.error(error);

                        Swal.fire({

                            icon: "error",

                            title: "Error",

                            text: "No se pudo eliminar el registro"
                        });
                    }
                }
            );
        });
};


/* ========================================= */
/* CREAR */
/* ========================================= */

const modalCrearPersonal = async () => {

    const result =
        await Swal.fire({

            title: "Nuevo Personal",

            width: "650px",

            confirmButtonText: "Guardar",

            cancelButtonText: "Cancelar",

            showCancelButton: true,

            html: `

                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                DNI o Carné de extranjería
                            </label>

                            <input
                                id="swalDni"
                                class="form-control"
                                maxlength="8"
                                placeholder="Opcional"
                            >

                        </div>

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Nombres
                            </label>

                            <input
                                id="swalNombres"
                                class="form-control"
                                placeholder="Juan Carlos"
                            >

                        </div>

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Apellidos
                            </label>

                            <input
                                id="swalApellidos"
                                class="form-control"
                                placeholder="Pérez Gómez"
                            >

                        </div>

                    </div>

                </div>

            `,

            focusConfirm: false,

            preConfirm: () => {

                const nombres =
                    document
                        .getElementById("swalNombres")
                        .value
                        .trim();

                const apellidos =
                    document
                        .getElementById("swalApellidos")
                        .value
                        .trim();

                const dni =
                    document
                        .getElementById("swalDni")
                        .value
                        .trim();

                if (
                    !nombres ||
                    !apellidos
                ) {

                    Swal.showValidationMessage(
                        "Complete todos los campos"
                    );

                    return false;
                }

                return {

                    nombres:
                        nombres.toUpperCase(),

                    apellidos:
                        apellidos.toUpperCase(),

                    dni:
                        document
                        .getElementById("swalDni")
                        .value
                        .trim(),

                    nombre:
                        `${apellidos} ${nombres}`
                            .toUpperCase()
                            .trim()
                };
            }
        });

    if (!result.isConfirmed) {
        return;
    }

    try {

        Swal.fire({

            title: "Guardando",

            text: "Registrando personal...",

            allowOutsideClick: false,

            didOpen: () => {
                Swal.showLoading();
            }
        });

        await crearPersonalModel(
            result.value
        );

        Swal.fire({

            icon: "success",

            title: "Personal registrado",

            text: result.value.nombre,

            timer: 1500,

            showConfirmButton: false
        });

        cargarPersonal();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text: "No se pudo registrar el personal"
        });
    }
};


/* ========================================= */
/* EDITAR */
/* ========================================= */

const modalEditarPersonal = async (item) => {

    const result =
        await Swal.fire({

            title: "Editar Personal",

            width: "650px",

            confirmButtonText: "Guardar Cambios",

            cancelButtonText: "Cancelar",

            showCancelButton: true,

            html: `

                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Nombres
                            </label>

                            <input
                                id="editNombres"
                                class="form-control"
                                value="${item.nombres || ""}"
                            >

                        </div>

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Apellidos
                            </label>

                            <input
                                id="editApellidos"
                                class="form-control"
                                value="${item.apellidos || ""}"
                            >

                        </div>

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                DNI o Carné de extranjería
                            </label>

                            <input
                                id="editDni"
                                class="form-control"
                                value="${item.dni || ""}"
                                placeholder="Opcional"
                            >

                        </div>

                    </div>

                </div>

            `,

            focusConfirm: false,

            preConfirm: () => {

                const nombres =
                    document
                        .getElementById("editNombres")
                        .value
                        .trim();

                const apellidos =
                    document
                        .getElementById("editApellidos")
                        .value
                        .trim();

                const dni =
                    document
                        .getElementById("editDni")
                        .value
                        .trim();

                if (

                    !nombres ||

                    !apellidos

                ) {

                    Swal.showValidationMessage(
                        "Complete nombres y apellidos"
                    );

                    return false;
                }

                return {

                    nombres:
                        nombres.toUpperCase(),

                    apellidos:
                        apellidos.toUpperCase(),

                    dni,

                    nombre:
                        `${apellidos} ${nombres}`
                            .toUpperCase()
                            .trim()
                };
            }
        });

    if (!result.isConfirmed) {
        return;
    }

    try {

        Swal.fire({

            title: "Actualizando",

            text: "Guardando cambios...",

            allowOutsideClick: false,

            didOpen: () => {
                Swal.showLoading();
            }
        });

        await actualizarPersonalModel(

            item.id,

            result.value

        );

        await Swal.fire({

            icon: "success",

            title: "Personal actualizado",

            timer: 1500,

            showConfirmButton: false
        });

        cargarPersonal();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text: "No se pudo actualizar el registro"
        });
    }
};

export {
    cargarPersonal
};