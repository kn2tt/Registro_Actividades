import {
    auth
} from "../config/firebase.js";

import {
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    eliminarCache
} from "./cacheService.js";


/* ========================================= */
/* GUARDAR SESIÓN */
/* ========================================= */

const guardarSesion = (
    usuario,
    recordar = false
) => {

    const storage =
        recordar
            ? localStorage
            : sessionStorage;

    storage.setItem(
        "perfilUsuario",
        JSON.stringify(usuario)
    );
};


/* ========================================= */
/* OBTENER SESIÓN */
/* ========================================= */

const obtenerSesion = () => {

    const local =
        localStorage.getItem(
            "perfilUsuario"
        );

    if (local) {

        try {

            return JSON.parse(local);

        } catch (error) {

            localStorage.removeItem(
                "perfilUsuario"
            );
        }
    }


    const session =
        sessionStorage.getItem(
            "perfilUsuario"
        );

    if (session) {

        try {

            return JSON.parse(session);

        } catch (error) {

            sessionStorage.removeItem(
                "perfilUsuario"
            );
        }
    }


    return null;
};


/* ========================================= */
/* CERRAR SESIÓN */
/* ========================================= */

const cerrarSesion = async () => {

    /*
     * Indicamos al resto de la aplicación
     * que el cierre de sesión es intencional.
     *
     * Esto evita que beforeunload vuelva
     * a guardar el borrador.
     */

    window.sesionCerrando = true;


    /*
     * Guardamos el perfil antes de eliminarlo.
     */

    const perfil =
        obtenerSesion();


    /* ========================= */
    /* ELIMINAR BORRADOR */
    /* ========================= */

    if (
        perfil &&
        perfil.usuario
    ) {

        const usuario =
            perfil.usuario
                .trim()
                .toLowerCase();

        localStorage.removeItem(
            `borradorActividad_${usuario}`
        );
    }


    /*
     * Eliminar posible clave antigua.
     */

    localStorage.removeItem(
        "actividadDraft"
    );


    /* ========================= */
    /* ELIMINAR CACHE */
    /* ========================= */

    eliminarCache();


    /* ========================= */
    /* CERRAR FIREBASE AUTH */
    /* ========================= */

    try {

        await signOut(auth);

    } catch (error) {

        console.error(
            "Error cerrando sesión en Firebase:",
            error
        );
    }


    /* ========================= */
    /* ELIMINAR SESIÓN */
    /* ========================= */

    localStorage.removeItem(
        "perfilUsuario"
    );

    sessionStorage.removeItem(
        "perfilUsuario"
    );
};


export {
    guardarSesion,
    obtenerSesion,
    cerrarSesion
};