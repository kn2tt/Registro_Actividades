import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

import {
    loginUsuario
} from "../services/authService.js";

import {
    guardarSesion
} from "../services/sessionService.js";

/* ========================================= */
/* DOM */
/* ========================================= */

const form =
    document.getElementById(
        "loginForm"
    );

/* ========================================= */
/* LOGIN */
/* ========================================= */

form.addEventListener(
    "submit",
    async (e) => {

        e.preventDefault();

        try {

            /* ========================================= */
            /* VALUES */
            /* ========================================= */

            const usuario =
                document.getElementById(
                    "usuario"
                ).value
                .trim()
                .toLowerCase();

            const password =
                document.getElementById(
                    "password"
                ).value.trim();

            const recordar =
                document.getElementById(
                    "recordarSesion"
                ).checked;

            /* ========================================= */
            /* VALIDAR */
            /* ========================================= */

            if (

                !usuario ||

                !password

            ) {

                Swal.fire({

                    icon: "warning",

                    title: "Campos incompletos",

                    text: "Ingrese usuario y contraseña"
                });

                return;
            }

            /* ========================================= */
            /* LOADING */
            /* ========================================= */

            Swal.fire({

                title: "Ingresando",

                text: "Validando credenciales...",

                allowOutsideClick: false,

                didOpen: () => {

                    Swal.showLoading();
                }
            });

            /* ========================================= */
            /* LOGIN */
            /* ========================================= */

            const user =
                await loginUsuario(

                    usuario,
                    password

                );

            /* ========================================= */
            /* VALIDAR ESTADO */
            /* ========================================= */

            if (!user.estado) {

                Swal.fire({

                    icon: "error",

                    title: "Usuario deshabilitado",

                    text: "Contacte al administrador"
                });

                return;
            }

            /* ========================================= */
            /* GUARDAR SESIÓN */
            /* ========================================= */

            guardarSesion(
                user,
                recordar
            );

            /* ========================================= */
            /* ÉXITO */
            /* ========================================= */

            await Swal.fire({

                icon: "success",

                title: "Bienvenido",

                text: `Hola ${user.usuario}`,

                timer: 1200,

                showConfirmButton: false
            });

            /* ========================================= */
            /* REDIRECCIÓN */
            /* ========================================= */

            if (user.rol === "admin") {

                window.location.href =
                    "./admin.html";

                return;
            }

            if (user.rol === "usuario") {

                window.location.href =
                    "./actividades.html";

                return;
            }

            /* ========================================= */
            /* ROL INVÁLIDO */
            /* ========================================= */

            Swal.fire({

                icon: "error",

                title: "Rol inválido"
            });

        } catch (error) {

            console.error(error);

            Swal.fire({

                icon: "error",

                title: "Error de autenticación",

                text:
                    error.message ||

                    "Credenciales incorrectas"
            });
        }
    }
);