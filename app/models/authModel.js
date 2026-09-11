import { db } from "../config/firebase.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


const buscarUsuario = async (usuario) => {

    const usuarioNormalizado =
        usuario
            .trim()
            .toLowerCase();


    const referencia =
        doc(
            db,
            "loginUsuarios",
            usuarioNormalizado
        );


    const documento =
        await getDoc(
            referencia
        );


    if (!documento.exists()) {

        return null;
    }


    const datos =
        documento.data();


    return {

        usuario:
            usuarioNormalizado,

        correo:
            (datos.correo || "")
                .trim()
                .toLowerCase()

    };
};


export {
    buscarUsuario
};