import { db, auth } from "../config/firebase.js";

import {
    collection,
    getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* ========================================= */
/* OBTENER USUARIOS */
/* ========================================= */

const obtenerUsuarios = async () => {

    const snap =
        await getDocs(
            collection(db, "usuarios")
        );

    return snap.docs.map(d => ({
        id: d.id,
        ...d.data()
    }));
};

/* ========================================= */
/* OBTENER TOKEN DEL ADMIN */
/* ========================================= */

const obtenerTokenAdministrador =
    async () => {

        const usuario =
            auth.currentUser;

        if (!usuario) {

            throw new Error(
                "No hay una sesión autenticada"
            );
        }

        return await usuario.getIdToken();
    };

/* ========================================= */
/* LLAMAR A MANAGE-USER */
/* ========================================= */

const ejecutarGestionUsuario =
    async (data) => {

        const token =
            await obtenerTokenAdministrador();

        const respuesta =
            await fetch(
                "/.netlify/functions/manage-user",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Bearer ${token}`
                    },

                    body:
                        JSON.stringify(data)
                }
            );

        let resultado;

        try {

            resultado =
                await respuesta.json();

        } catch {

            throw new Error(
                "El servidor devolvió una respuesta no válida"
            );
        }

        if (
            !respuesta.ok ||
            !resultado.success
        ) {

            throw new Error(
                resultado.error ||
                "No se pudo realizar la operación"
            );
        }

        return resultado;
    };

/* ========================================= */
/* CREAR USUARIO */
/* ========================================= */

const crearUsuario = async (data) => {

    return await ejecutarGestionUsuario({

        action: "create",

        usuario:
            data.usuario,

        password:
            data.password,

        nombres:
            data.nombres,

        apellidos:
            data.apellidos,

        correo:
            data.correo,

        rol:
            data.rol
    });
};

/* ========================================= */
/* ELIMINAR USUARIO */
/* ========================================= */

const eliminarUsuario = async (id) => {

    return await ejecutarGestionUsuario({

        action: "delete",

        uid: id
    });
};

/* ========================================= */
/* ACTUALIZAR USUARIO */
/* ========================================= */

const actualizarUsuario = async (
    id,
    data
) => {

    return await ejecutarGestionUsuario({

        action: "update",

        uid: id,

        nombres:
            data.nombres,

        apellidos:
            data.apellidos,

        correo:
            data.correo,

        rol:
            data.rol,

        estado:
            data.estado,

        ...(data.password
            ? {
                password:
                    data.password
            }
            : {})
    });
};

export {
    obtenerUsuarios,
    crearUsuario,
    eliminarUsuario,
    actualizarUsuario
};