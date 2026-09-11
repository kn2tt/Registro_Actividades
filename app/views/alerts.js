import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

/* =========================================
LOADING
========================================= */

const mostrarCarga = (

    titulo = "Cargando...",
    subtitulo = "Espere un momento"

) => {

    Swal.fire({

        title: titulo,

        text: subtitulo,

        allowOutsideClick: false,

        allowEscapeKey: false,

        showConfirmButton: false,

        didOpen: () => {

            Swal.showLoading();
        }
    });
};

const ocultarCarga = () => {

    Swal.close();
};

/* =========================================
ÉXITO
========================================= */

const mostrarExito = (mensaje) => {

    return Swal.fire({

        icon: "success",

        title: "Operación exitosa",

        text: mensaje,

        timer: 2200,

        showConfirmButton: false
    });
};

/* =========================================
ERROR
========================================= */

const mostrarError = (mensaje) => {

    return Swal.fire({

        icon: "error",

        title: "Error",

        text: mensaje
    });
};

/* =========================================
INFO
========================================= */

const mostrarInfo = (

    mensaje,
    titulo = "Información"

) => {

    return Swal.fire({

        icon: "info",

        title: titulo,

        text: mensaje
    });
};

/* =========================================
CONFIRMACIÓN
========================================= */

const confirmarAccion = async (

    mensaje = "¿Desea continuar?",
    titulo = "Confirmar acción"

) => {

    const result = await Swal.fire({

        icon: "warning",

        title: titulo,

        text: mensaje,

        showCancelButton: true,

        confirmButtonText: "Aceptar",

        cancelButtonText: "Cancelar",

        confirmButtonColor: "#dc3545",

        cancelButtonColor: "#6c757d"
    });

    return result.isConfirmed;
};

/* =========================================
EXPORTS
========================================= */

export {

    mostrarCarga,
    ocultarCarga,

    mostrarExito,
    mostrarError,
    mostrarInfo,

    confirmarAccion
};