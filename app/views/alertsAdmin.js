import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

/* ========================================= */
/* CARGA */
/* ========================================= */

const mostrarCarga = (
    titulo = "Procesando",
    texto = "Espere..."
) => {

    Swal.fire({

        title: titulo,

        text: texto,

        allowOutsideClick: false,

        didOpen: () => {

            Swal.showLoading();
        }
    });
};

/* ========================================= */
/* OCULTAR */
/* ========================================= */

const ocultarCarga = () => {

    Swal.close();
};

/* ========================================= */
/* ÉXITO */
/* ========================================= */

const mostrarExito = (
    mensaje = "Operación exitosa"
) => {

    Swal.fire({

        icon: "success",

        title: "Éxito",

        text: mensaje,

        timer: 1800,

        showConfirmButton: false
    });
};

/* ========================================= */
/* ERROR */
/* ========================================= */

const mostrarError = (
    mensaje = "Ocurrió un error"
) => {

    Swal.fire({

        icon: "error",

        title: "Error",

        text: mensaje
    });
};

/* ========================================= */
/* CONFIRMACIÓN */
/* ========================================= */

const confirmarAccion = async (

    titulo = "¿Continuar?",

    texto = "Esta acción no se puede deshacer"

) => {

    const result = await Swal.fire({

        icon: "warning",

        title: titulo,

        text: texto,

        showCancelButton: true,

        confirmButtonText: "Sí, continuar",

        cancelButtonText: "Cancelar",

        reverseButtons: true
    });

    return result.isConfirmed;
};

export {

    mostrarCarga,
    ocultarCarga,
    mostrarExito,
    mostrarError,
    confirmarAccion
};