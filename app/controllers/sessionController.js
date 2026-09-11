import Swal from
    "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

import {
    cerrarSesion
} from "../services/sessionService.js";

/* ========================================= */
/* BOTON CERRAR SESION */
/* ========================================= */

const btnCerrarSesion =
    document.getElementById(
        "btnCerrarSesion"
    );

if (btnCerrarSesion) {

    btnCerrarSesion.addEventListener(
        "click",
        async () => {

            const result =
                await Swal.fire({

                    icon: "question",

                    title:
                        "¿Cerrar sesión?",

                    showCancelButton: true,

                    confirmButtonText:
                        "Sí",

                    cancelButtonText:
                        "Cancelar"
                });

            if (!result.isConfirmed) {
                return;
            }

            await cerrarSesion();

            window.location.href =
                "./index.html";
        }
    );
}