import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

import {
    obtenerEquiposModel,
    crearEquipoModel,
    actualizarEquipoModel,
    eliminarEquipoModel
} from "../models/equipoModel.js";

import {
    renderEquipos
} from "../views/equipoView.js";


const viewContainer =
    document.getElementById(
        "viewContainer"
    );


let equipos = [];


/* ========================================= */
/* CARGAR EQUIPOS */
/* ========================================= */

const cargarEquipos = async () => {

    try {

        equipos =
            await obtenerEquiposModel();


        equipos.sort((a, b) =>
            a.nombre.localeCompare(
                b.nombre,
                "es",
                {
                    sensitivity: "base"
                }
            )
        );


        viewContainer.innerHTML =
            renderEquipos(equipos);


        activarEventos();

    } catch (error) {

        console.error(error);

        Swal.fire({

            icon: "error",

            title: "Error",

            text:
                "No se pudieron cargar los equipos"

        });

    }

};


/* ========================================= */
/* EVENTOS */
/* ========================================= */

const activarEventos = () => {


    /* ===================================== */
    /* NUEVO EQUIPO */
    /* ===================================== */

    document
        .getElementById(
            "btnNuevoEquipo"
        )
        ?.addEventListener(
            "click",
            modalCrearEquipo
        );


    /* ===================================== */
    /* EDITAR */
    /* ===================================== */

    document
        .querySelectorAll(
            ".btnEditarEquipo"
        )
        .forEach(btn => {

            btn.addEventListener(
                "click",
                () => {

                    const equipo =
                        equipos.find(
                            e =>
                                e.id ===
                                btn.dataset.id
                        );


                    if (equipo) {

                        modalEditarEquipo(
                            equipo
                        );

                    }

                }
            );

        });


    /* ===================================== */
    /* ELIMINAR */
    /* ===================================== */

    document
        .querySelectorAll(
            ".btnEliminarEquipo"
        )
        .forEach(btn => {

            btn.addEventListener(
                "click",
                async () => {

                    const equipo =
                        equipos.find(
                            e =>
                                e.id ===
                                btn.dataset.id
                        );


                    const result =
                        await Swal.fire({

                            icon: "warning",

                            title:
                                "Eliminar equipo",

                            text:
                                `¿Desea eliminar "${equipo?.nombre || "este equipo"}"?`,

                            showCancelButton: true,

                            confirmButtonText:
                                "Sí, eliminar",

                            cancelButtonText:
                                "Cancelar",

                            confirmButtonColor:
                                "#dc3545"

                        });


                    if (!result.isConfirmed)
                        return;


                    try {

                        Swal.fire({

                            title:
                                "Eliminando",

                            text:
                                "Procesando solicitud...",

                            allowOutsideClick:
                                false,

                            didOpen: () => {

                                Swal.showLoading();

                            }

                        });


                        await eliminarEquipoModel(
                            btn.dataset.id
                        );


                        await Swal.fire({

                            icon: "success",

                            title:
                                "Equipo eliminado",

                            timer: 1500,

                            showConfirmButton:
                                false

                        });


                        cargarEquipos();


                    } catch (error) {

                        console.error(error);


                        Swal.fire({

                            icon: "error",

                            title: "Error",

                            text:
                                "No se pudo eliminar el equipo"

                        });

                    }

                }
            );

        });

};


/* ========================================= */
/* CREAR EQUIPO */
/* ========================================= */

const modalCrearEquipo = async () => {


    const result =
        await Swal.fire({

            title:
                "Nuevo Equipo",

            width:
                "650px",

            confirmButtonText:
                "Guardar",

            cancelButtonText:
                "Cancelar",

            showCancelButton:
                true,

            html: `

                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <!-- NOMBRE -->

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Nombre
                            </label>

                            <input
                                id="swalNombreEquipo"
                                class="form-control"
                                placeholder="Nombre del equipo"
                            >

                        </div>


                        <!-- PART NUMBER -->

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Part Number
                            </label>

                            <input
                                id="swalPartNumberEquipo"
                                class="form-control"
                                placeholder="Part Number"
                            >

                        </div>


                        <!-- SERIAL NUMBER -->

                        <div class="col-12">

                            <label class="form-label fw-semibold">
                                Serial Number
                            </label>

                            <div class="mt-1">

                                <div class="form-check">

                                    <input
                                        class="form-check-input"
                                        type="radio"
                                        name="swalTieneSerial"
                                        id="swalSerialSi"
                                        value="si"
                                    >

                                    <label
                                        class="form-check-label"
                                        for="swalSerialSi"
                                    >
                                        Sí tiene Serial Number
                                    </label>

                                </div>


                                <div class="form-check">

                                    <input
                                        class="form-check-input"
                                        type="radio"
                                        name="swalTieneSerial"
                                        id="swalSerialNo"
                                        value="no"
                                        checked
                                    >

                                    <label
                                        class="form-check-label"
                                        for="swalSerialNo"
                                    >
                                        No tiene Serial Number
                                    </label>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            `,

            focusConfirm:
                false,


            preConfirm: () => {


                const nombre =
                    document
                        .getElementById(
                            "swalNombreEquipo"
                        )
                        .value
                        .trim();


                const partNumber =
                    document
                        .getElementById(
                            "swalPartNumberEquipo"
                        )
                        .value
                        .trim();


                const tieneSerial =
                    document
                        .querySelector(
                            "input[name='swalTieneSerial']:checked"
                        )
                        ?.value;


                if (!nombre) {

                    Swal.showValidationMessage(
                        "Ingrese el nombre del equipo"
                    );

                    return false;

                }


                if (!partNumber) {

                    Swal.showValidationMessage(
                        "Ingrese el Part Number"
                    );

                    return false;

                }


                if (!tieneSerial) {

                    Swal.showValidationMessage(
                        "Indique si el equipo tiene Serial Number"
                    );

                    return false;

                }


                return {

                    nombre:
                        nombre,

                    partNumber:
                        partNumber,

                    tieneSerial:
                        tieneSerial === "si"

                };

            }

        });


    if (!result.isConfirmed)
        return;


    try {

        Swal.fire({

            title:
                "Guardando",

            text:
                "Registrando equipo...",

            allowOutsideClick:
                false,

            didOpen: () => {

                Swal.showLoading();

            }

        });


        await crearEquipoModel(
            result.value
        );


        await Swal.fire({

            icon:
                "success",

            title:
                "Equipo registrado",

            text:
                result.value.nombre,

            timer:
                1500,

            showConfirmButton:
                false

        });


        cargarEquipos();


    } catch (error) {

        console.error(error);


        Swal.fire({

            icon:
                "error",

            title:
                "Error",

            text:
                "No se pudo registrar el equipo"

        });

    }

};


/* ========================================= */
/* EDITAR EQUIPO */
/* ========================================= */

const modalEditarEquipo = async (
    equipo
) => {


    const result =
        await Swal.fire({

            title:
                "Editar Equipo",

            width:
                "650px",

            confirmButtonText:
                "Guardar cambios",

            cancelButtonText:
                "Cancelar",

            showCancelButton:
                true,

            html: `

                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <!-- NOMBRE -->

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Nombre
                            </label>

                            <input
                                id="editNombreEquipo"
                                class="form-control"
                                value="${equipo.nombre || ""}"
                            >

                        </div>


                        <!-- PART NUMBER -->

                        <div class="col-md-6">

                            <label class="form-label fw-semibold">
                                Part Number
                            </label>

                            <input
                                id="editPartNumberEquipo"
                                class="form-control"
                                value="${equipo.partNumber || ""}"
                            >

                        </div>


                        <!-- SERIAL -->

                        <div class="col-12">

                            <label class="form-label fw-semibold">
                                Serial Number
                            </label>

                            <div class="mt-1">

                                <div class="form-check">

                                    <input
                                        class="form-check-input"
                                        type="radio"
                                        name="editTieneSerial"
                                        id="editSerialSi"
                                        value="si"
                                        ${equipo.tieneSerial === true ? "checked" : ""}
                                    >

                                    <label
                                        class="form-check-label"
                                        for="editSerialSi"
                                    >
                                        Sí tiene Serial Number
                                    </label>

                                </div>


                                <div class="form-check">

                                    <input
                                        class="form-check-input"
                                        type="radio"
                                        name="editTieneSerial"
                                        id="editSerialNo"
                                        value="no"
                                        ${equipo.tieneSerial !== true ? "checked" : ""}
                                    >

                                    <label
                                        class="form-check-label"
                                        for="editSerialNo"
                                    >
                                        No tiene Serial Number
                                    </label>

                                </div>

                            </div>

                        </div>

                    </div>

                </div>

            `,

            focusConfirm:
                false,


            preConfirm: () => {


                const nombre =
                    document
                        .getElementById(
                            "editNombreEquipo"
                        )
                        .value
                        .trim();


                const partNumber =
                    document
                        .getElementById(
                            "editPartNumberEquipo"
                        )
                        .value
                        .trim();


                const tieneSerial =
                    document
                        .querySelector(
                            "input[name='editTieneSerial']:checked"
                        )
                        ?.value;


                if (!nombre) {

                    Swal.showValidationMessage(
                        "Ingrese el nombre del equipo"
                    );

                    return false;

                }


                if (!partNumber) {

                    Swal.showValidationMessage(
                        "Ingrese el Part Number"
                    );

                    return false;

                }


                if (!tieneSerial) {

                    Swal.showValidationMessage(
                        "Indique si el equipo tiene Serial Number"
                    );

                    return false;

                }


                return {

                    nombre:
                        nombre,

                    partNumber:
                        partNumber,

                    tieneSerial:
                        tieneSerial === "si"

                };

            }

        });


    if (!result.isConfirmed)
        return;


    try {

        Swal.fire({

            title:
                "Actualizando",

            text:
                "Guardando cambios...",

            allowOutsideClick:
                false,

            didOpen: () => {

                Swal.showLoading();

            }

        });


        await actualizarEquipoModel(

            equipo.id,

            result.value

        );


        await Swal.fire({

            icon:
                "success",

            title:
                "Equipo actualizado",

            timer:
                1500,

            showConfirmButton:
                false

        });


        cargarEquipos();


    } catch (error) {

        console.error(error);


        Swal.fire({

            icon:
                "error",

            title:
                "Error",

            text:
                "No se pudo actualizar el equipo"

        });

    }

};


export {

    cargarEquipos

};