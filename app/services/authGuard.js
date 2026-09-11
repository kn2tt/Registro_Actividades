import Swal from
    "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

import {
    auth,
    db
} from "../config/firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
    obtenerSesion,
    cerrarSesion
} from "./sessionService.js";


/* ========================================= */
/* PERFIL AUTENTICADO */
/* ========================================= */

const obtenerPerfilAutenticado = async (
    usuarioAuth = auth.currentUser
) => {

    if (!usuarioAuth) {

        return null;
    }

    const referencia =
        doc(
            db,
            "usuarios",
            usuarioAuth.uid
        );

    const documento =
        await getDoc(
            referencia
        );

    if (!documento.exists()) {

        return null;
    }

    const perfil =
        documento.data();

    if (
        perfil.uid &&
        perfil.uid !== usuarioAuth.uid
    ) {

        return null;
    }

    return {

        id:
            documento.id,

        ...perfil,

        uid:
            usuarioAuth.uid,

        correo:
            perfil.correo ||
            usuarioAuth.email

    };
};


/* ========================================= */
/* PROCESAR SESIÓN */
/* ========================================= */

const procesarSesion = async (
    usuarioAuth,
    rolPermitido,
    resolve
) => {

    /* ========================= */
    /* NO AUTENTICADO */
    /* ========================= */

    if (!usuarioAuth) {

        window.location.href =
            "./index.html";

        resolve(null);

        return;
    }


    try {

        const usuario =
            await obtenerPerfilAutenticado(
                usuarioAuth
            );


        /* ========================= */
        /* PERFIL NO DISPONIBLE */
        /* ========================= */

        if (!usuario) {

            await cerrarSesion();

            await Swal.fire({

                icon:
                    "error",

                title:
                    "Sesión no disponible",

                text:
                    "No se pudo recuperar el perfil de la sesión"

            });

            window.location.href =
                "./index.html";

            resolve(null);

            return;
        }


        /* ========================= */
        /* USUARIO DESHABILITADO */
        /* ========================= */

        if (
            usuario.estado === false
        ) {

            await cerrarSesion();

            await Swal.fire({

                icon:
                    "error",

                title:
                    "Usuario deshabilitado",

                text:
                    "Contacte al administrador"

            });

            window.location.href =
                "./index.html";

            resolve(null);

            return;
        }


        /* ========================= */
        /* VALIDAR ROL */
        /* ========================= */

        if (
            rolPermitido &&
            usuario.rol !== rolPermitido
        ) {

            await cerrarSesion();

            await Swal.fire({

                icon:
                    "error",

                title:
                    "Acceso denegado"

            });

            window.location.href =
                "./index.html";

            resolve(null);

            return;
        }


        /* ========================= */
        /* SESIÓN VÁLIDA */
        /* ========================= */

        resolve(
            usuario
        );

    } catch (error) {

        console.error(
            "Error validando sesión:",
            error
        );

        await cerrarSesion();

        window.location.href =
            "./index.html";

        resolve(null);
    }
};


/* ========================================= */
/* VALIDAR SESIÓN */
/* ========================================= */

const validarSesion = (
    rolPermitido = null
) => {

    return new Promise(
        (resolve) => {

            /*
             * Firebase ya tiene el usuario disponible.
             *
             * No esperamos innecesariamente
             * a onAuthStateChanged().
             */

            if (auth.currentUser) {

                procesarSesion(
                    auth.currentUser,
                    rolPermitido,
                    resolve
                );

                return;
            }


            /*
             * Solo esperamos a Firebase cuando
             * todavía no conocemos el estado
             * de autenticación.
             */

            let procesado = false;

            const cancelar =
                onAuthStateChanged(
                    auth,
                    async (usuarioAuth) => {

                        if (procesado) {
                            return;
                        }

                        procesado = true;

                        cancelar();

                        await procesarSesion(
                            usuarioAuth,
                            rolPermitido,
                            resolve
                        );
                    }
                );
        }
    );
};


export {
    validarSesion,
    obtenerPerfilAutenticado
};