import Swal from
    "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

import {
    obtenerMaterialesModel,
    crearMaterialModel,
    actualizarMaterialModel,
    eliminarMaterialModel
} from "../models/materialModel.js";

import {
    renderMateriales
} from "../views/materialView.js";

import {
    mostrarCarga,
    ocultarCarga,
    mostrarExito,
    mostrarError,
    confirmarAccion
} from "../views/alertsAdmin.js";


/* ========================================= */
/* CARGAR MATERIALES */
/* ========================================= */

const cargarMateriales = async () => {

    try {

        const materiales =
            await obtenerMaterialesModel();

        materiales.sort(
            (a, b) =>
                (a.nombre || "")
                    .localeCompare(
                        b.nombre || "",
                        "es",
                        {
                            sensitivity: "base"
                        }
                    )
        );

        const container =
            document.getElementById(
                "viewContainer"
            );

        if (!container) return;

        container.innerHTML =
            renderMateriales(
                materiales
            );

        activarEventosMateriales(
            materiales
        );

    } catch (error) {

        console.error(
            "Error cargando materiales:",
            error
        );

        mostrarError(
            "Error cargando materiales"
        );
    }
};


/* ========================================= */
/* ACTIVAR EVENTOS */
/* ========================================= */

const activarEventosMateriales = (
    materiales
) => {

    /* ========================= */
    /* NUEVO MATERIAL */
    /* ========================= */

    const btnNuevo =
        document.getElementById(
            "btnNuevoMaterial"
        );

    if (btnNuevo) {

        btnNuevo.addEventListener(
            "click",
            modalCrearMaterial
        );

    }


    /* ========================= */
    /* EDITAR MATERIAL */
    /* ========================= */

    document
        .querySelectorAll(
            ".btnEditarMaterial"
        )
        .forEach(btn => {

            btn.addEventListener(
                "click",
                () => {

                    const id =
                        btn.dataset.id;

                    const material =
                        materiales.find(
                            m => m.id === id
                        );

                    if (material) {

                        modalEditarMaterial(
                            material
                        );

                    }

                }
            );

        });


    /* ========================= */
    /* ELIMINAR MATERIAL */
    /* ========================= */

    document
        .querySelectorAll(
            ".btnEliminarMaterial"
        )
        .forEach(btn => {

            btn.addEventListener(
                "click",
                async () => {

                    const id =
                        btn.dataset.id;

                    const material =
                        materiales.find(
                            m => m.id === id
                        );

                    if (!material) {
                        return;
                    }

                    const confirmado =
                        await confirmarAccion(
                            "¿Eliminar material?",
                            `Se eliminará "${material.nombre}".`
                        );

                    if (!confirmado) {
                        return;
                    }

                    try {

                        mostrarCarga(
                            "Eliminando material",
                            "Procesando..."
                        );

                        await eliminarMaterialModel(
                            id
                        );

                        ocultarCarga();

                        mostrarExito(
                            "Material eliminado correctamente"
                        );

                        await cargarMateriales();

                    } catch (error) {

                        console.error(
                            "Error eliminando material:",
                            error
                        );

                        ocultarCarga();

                        mostrarError(
                            "Error al eliminar material"
                        );
                    }

                }
            );

        });

};


/* ========================================= */
/* CREAR MATERIAL */
/* ========================================= */

const modalCrearMaterial = async () => {

    const resultado =
        await Swal.fire({

            title:
                "Nuevo Material",

            html: `

                <input
                    type="text"
                    id="swalNombreMaterial"
                    class="swal2-input"
                    placeholder="Nombre del material"
                    maxlength="150"
                >

            `,

            width: "650px",

            showCancelButton: true,

            confirmButtonText:
                "Guardar",

            cancelButtonText:
                "Cancelar",

            focusConfirm: false,

            preConfirm: () => {

                const nombre =
                    document
                        .getElementById(
                            "swalNombreMaterial"
                        )
                        ?.value
                        .trim();

                if (!nombre) {

                    Swal.showValidationMessage(
                        "Ingrese el nombre del material"
                    );

                    return false;
                }

                return {
                    nombre
                };

            }

        });


    if (!resultado.isConfirmed) {
        return;
    }


    try {

        mostrarCarga(
            "Guardando material",
            "Procesando..."
        );

        await crearMaterialModel(
            resultado.value
        );

        ocultarCarga();

        mostrarExito(
            "Material creado correctamente"
        );

        await cargarMateriales();

    } catch (error) {

        console.error(
            "Error creando material:",
            error
        );

        ocultarCarga();

        mostrarError(
            "Error al crear material"
        );
    }

};


/* ========================================= */
/* EDITAR MATERIAL */
/* ========================================= */

const modalEditarMaterial = async (
    material
) => {

    const resultado =
        await Swal.fire({

            title:
                "Editar Material",

            html: `

                <input
                    type="text"
                    id="swalNombreMaterial"
                    class="swal2-input"
                    placeholder="Nombre del material"
                    maxlength="150"
                    value="${material.nombre || ""}"
                >

            `,

            width: "650px",

            showCancelButton: true,

            confirmButtonText:
                "Guardar cambios",

            cancelButtonText:
                "Cancelar",

            focusConfirm: false,

            preConfirm: () => {

                const nombre =
                    document
                        .getElementById(
                            "swalNombreMaterial"
                        )
                        ?.value
                        .trim();

                if (!nombre) {

                    Swal.showValidationMessage(
                        "Ingrese el nombre del material"
                    );

                    return false;
                }

                return {
                    nombre
                };

            }

        });


    if (!resultado.isConfirmed) {
        return;
    }


    try {

        mostrarCarga(
            "Actualizando material",
            "Procesando..."
        );

        await actualizarMaterialModel(
            material.id,
            resultado.value
        );

        ocultarCarga();

        mostrarExito(
            "Material actualizado correctamente"
        );

        await cargarMateriales();

    } catch (error) {

        console.error(
            "Error actualizando material:",
            error
        );

        ocultarCarga();

        mostrarError(
            "Error al actualizar material"
        );
    }

};


export {
    cargarMateriales
};