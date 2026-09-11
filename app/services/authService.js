import {
    buscarUsuario
} from "../models/authModel.js";

import {
    auth,
    db
} from "../config/firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


/* ========================================= */
/* LOGIN */
/* ========================================= */

const loginUsuario = async (
    usuario,
    password
) => {

    /* ========================================= */
    /* BUSCAR CORREO */
    /* ========================================= */

    const login =
        await buscarUsuario(
            usuario
        );


    if (!login) {

        throw new Error(
            "Usuario no encontrado"
        );
    }


    const correo =
        (login.correo || "")
            .trim()
            .toLowerCase();


    if (!correo) {

        throw new Error(
            "El usuario no tiene un correo registrado"
        );
    }


    /* ========================================= */
    /* FIREBASE AUTHENTICATION */
    /* ========================================= */

    let credencial;


    try {

        credencial =
            await signInWithEmailAndPassword(
                auth,
                correo,
                password
            );

    } catch (error) {

        console.error(
            "Error de Firebase Authentication:",
            error
        );


        switch (error.code) {

            case "auth/invalid-credential":

                throw new Error(
                    "Usuario o contraseña incorrectos"
                );


            case "auth/invalid-email":

                throw new Error(
                    "El correo del usuario no es válido"
                );


            case "auth/user-disabled":

                throw new Error(
                    "La cuenta de Firebase está deshabilitada"
                );


            case "auth/too-many-requests":

                throw new Error(
                    "Demasiados intentos. Espere unos minutos antes de volver a intentarlo"
                );


            default:

                throw new Error(
                    "No se pudo autenticar el usuario"
                );
        }
    }


    /* ========================================= */
    /* USUARIO AUTHENTICADO */
    /* ========================================= */

    const usuarioAuth =
        credencial.user;


    /* ========================================= */
    /* OBTENER PERFIL */
    /* ========================================= */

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

        await signOut(auth);

        throw new Error(
            "No se encontró el perfil del usuario autenticado"
        );
    }


    const perfil =
        documento.data();


    /* ========================================= */
    /* VALIDAR UID */
    /* ========================================= */

    if (
        perfil.uid &&
        perfil.uid !== usuarioAuth.uid
    ) {

        await signOut(auth);

        throw new Error(
            "La cuenta de autenticación no corresponde al usuario registrado"
        );
    }


    /* ========================================= */
    /* VALIDAR ESTADO */
    /* ========================================= */

    if (
        perfil.estado === false
    ) {

        await signOut(auth);

        throw new Error(
            "Usuario deshabilitado"
        );
    }


    /* ========================================= */
    /* PERFIL FINAL */
    /* ========================================= */

    return {

        id:
            documento.id,

        ...perfil,

        usuario:
            perfil.usuario ||
            login.usuario,

        uid:
            usuarioAuth.uid,

        correo:
            usuarioAuth.email

    };
};


export {
    loginUsuario
};