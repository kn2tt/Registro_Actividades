import {
    getApps,
    initializeApp,
    cert
} from "firebase-admin/app";

import {
    getAuth
} from "firebase-admin/auth";

import {
    getFirestore,
    FieldValue
} from "firebase-admin/firestore";

const privateKey =
    process.env.FIREBASE_PRIVATE_KEY
        ?.replace(/\\n/g, "\n");

    console.log(
        "RUNTIME:",
        process.version,
        "PLATFORM:",
        process.platform
    );

    console.log(
        "FIREBASE ADMIN:",
        typeof initializeApp,
        "PRIVATE KEY:",
        privateKey
            ? "PRESENTE"
            : "AUSENTE"
    );

if (getApps().length === 0) {

    initializeApp({

        credential:
            cert({

                projectId:
                    process.env.FIREBASE_PROJECT_ID,

                clientEmail:
                    process.env.FIREBASE_CLIENT_EMAIL,

                privateKey

            })

    });
}

const auth = getAuth();
const db = getFirestore();

/* ========================================= */
/* RESPUESTAS */
/* ========================================= */

const respuesta = (
    statusCode,
    data
) => {

    return {

        statusCode,

        headers: {
            "Content-Type":
                "application/json"
        },

        body:
            JSON.stringify(data)

    };
};

/* ========================================= */
/* OBTENER TOKEN */
/* ========================================= */

const obtenerToken = (event) => {

    const authorization =
        event.headers?.authorization ||
        event.headers?.Authorization ||
        "";

    if (
        !authorization.startsWith(
            "Bearer "
        )
    ) {

        return null;
    }

    return authorization
        .substring(7)
        .trim();
};

/* ========================================= */
/* VERIFICAR ADMINISTRADOR */
/* ========================================= */

const verificarAdministrador =
    async (event) => {

        const token =
            obtenerToken(event);

        if (!token) {

            throw new Error(
                "NO_AUTH"
            );
        }

        const tokenDecodificado =
            await auth.verifyIdToken(
                token
            );

        const uid =
            tokenDecodificado.uid;

        const referencia =
            db
                .collection("usuarios")
                .doc(uid);

        const documento =
            await referencia.get();

        if (!documento.exists) {

            throw new Error(
                "NO_PROFILE"
            );
        }

        const perfil =
            documento.data();

        if (
            perfil.rol !== "admin"
        ) {

            throw new Error(
                "NOT_ADMIN"
            );
        }

        if (
            perfil.estado === false
        ) {

            throw new Error(
                "DISABLED"
            );
        }

        return {
            uid,
            perfil
        };
    };

/* ========================================= */
/* CREAR USUARIO */
/* ========================================= */

const crearUsuario =
    async (data) => {

        const usuario =
            (data.usuario || "")
                .trim()
                .toLowerCase();

        const correo =
            (data.correo || "")
                .trim()
                .toLowerCase();

        const password =
            data.password || "";

        const nombres =
            (data.nombres || "").trim();

        const apellidos =
            (data.apellidos || "").trim();

        const rol =
            data.rol || "usuario";

        if (
            !usuario ||
            !correo ||
            !password ||
            !nombres ||
            !apellidos
        ) {

            throw new Error(
                "Faltan datos obligatorios"
            );
        }

        if (
            password.length < 6
        ) {

            throw new Error(
                "La contraseña debe tener al menos 6 caracteres"
            );
        }

        if (
            !["admin", "usuario"]
                .includes(rol)
        ) {

            throw new Error(
                "Rol no válido"
            );
        }

        const loginReferencia =
            db
                .collection("loginUsuarios")
                .doc(usuario);

        const loginDocumento =
            await loginReferencia.get();

        if (
            loginDocumento.exists
        ) {

            throw new Error(
                "El nombre de usuario ya existe"
            );
        }

        let usuarioAuth = null;

        try {

            usuarioAuth =
                await auth.createUser({

                    email: correo,

                    password,

                    disabled: false

                });

            const uid =
                usuarioAuth.uid;

            await db
                .collection("usuarios")
                .doc(uid)
                .set({

                    uid,

                    usuario,

                    correo,

                    nombres,

                    apellidos,

                    rol,

                    estado: true

                });

            await loginReferencia.set({

                correo

            });

            return {

                uid,

                usuario,

                correo

            };

        } catch (error) {

            if (usuarioAuth) {

                try {

                    await auth.deleteUser(
                        usuarioAuth.uid
                    );

                } catch (cleanupError) {

                    console.error(
                        "Error limpiando usuario de Auth:",
                        cleanupError
                    );
                }
            }

            throw error;
        }
    };

/* ========================================= */
/* ACTUALIZAR USUARIO */
/* ========================================= */

const actualizarUsuario =
    async (
        data,
        administradorUid
    ) => {

        const uid =
            (data.uid || "").trim();

        if (!uid) {

            throw new Error(
                "UID del usuario no proporcionado"
            );
        }

        const referencia =
            db
                .collection("usuarios")
                .doc(uid);

        const documento =
            await referencia.get();

        if (!documento.exists) {

            throw new Error(
                "Usuario no encontrado"
            );
        }

        const usuarioActual =
            documento.data();

        const correo =
            (data.correo || "")
                .trim()
                .toLowerCase();

        const nombres =
            (data.nombres || "").trim();

        const apellidos =
            (data.apellidos || "").trim();

        const rol =
            data.rol || usuarioActual.rol;

        const estado =
            data.estado !== false;

        const password =
            data.password || "";

        /*
         * Un administrador puede editar
         * su propio perfil, pero no puede
         * cambiarse el rol.
         */

        if (
            uid === administradorUid &&
            rol !== usuarioActual.rol
        ) {

            throw new Error(
                "No puede cambiar su propio rol"
            );
        }

        if (
            !["admin", "usuario"]
                .includes(rol)
        ) {

            throw new Error(
                "Rol no válido"
            );
        }

        if (
            !correo ||
            !nombres ||
            !apellidos
        ) {

            throw new Error(
                "Faltan datos obligatorios"
            );
        }

        if (
            password &&
            password.length < 6
        ) {

            throw new Error(
                "La nueva contraseña debe tener al menos 6 caracteres"
            );
        }

        const usuarioAuth =
            await auth.getUser(uid);

        const emailAnterior =
            (
                usuarioActual.correo ||
                usuarioAuth.email ||
                ""
            )
                .trim()
                .toLowerCase();

        const username =
            (
                usuarioActual.usuario ||
                ""
            )
                .trim()
                .toLowerCase();

        const cambiosAuth = {

            email: correo,

            disabled:
                !estado

        };

        if (password) {

            cambiosAuth.password =
                password;
        }

        await auth.updateUser(
            uid,
            cambiosAuth
        );

        await referencia.update({

            correo,

            nombres,

            apellidos,

            rol,

            estado

        });

        if (username) {

            await db
                .collection("loginUsuarios")
                .doc(username)
                .set({

                    correo

                });
        }

        return {

            uid,

            emailAnterior,

            correo

        };
    };

/* ========================================= */
/* ELIMINAR USUARIO */
/* ========================================= */

const eliminarUsuario =
    async (
        uid,
        administradorUid
    ) => {

        if (!uid) {

            throw new Error(
                "UID del usuario no proporcionado"
            );
        }

        if (
            uid === administradorUid
        ) {

            throw new Error(
                "No puede eliminar su propia cuenta"
            );
        }

        const referencia =
            db
                .collection("usuarios")
                .doc(uid);

        const documento =
            await referencia.get();

        if (!documento.exists) {

            throw new Error(
                "Usuario no encontrado"
            );
        }

        const usuario =
            documento.data();

        const username =
            (
                usuario.usuario ||
                ""
            )
                .trim()
                .toLowerCase();

        await auth.deleteUser(
            uid
        );

        await referencia.delete();

        if (username) {

            await db
                .collection("loginUsuarios")
                .doc(username)
                .delete();
        }

        return {
            uid
        };
    };

/* ========================================= */
/* FUNCIÓN PRINCIPAL */
/* ========================================= */

export const handler =
    async (event) => {

        if (
            event.httpMethod !== "POST"
        ) {

            return respuesta(
                405,
                {
                    success: false,
                    error:
                        "Método no permitido"
                }
            );
        }

        try {

            const administrador =
                await verificarAdministrador(
                    event
                );

            let data;

            try {

                data =
                    JSON.parse(
                        event.body || "{}"
                    );

            } catch {

                return respuesta(
                    400,
                    {
                        success: false,
                        error:
                            "JSON inválido"
                    }
                );
            }

            const accion =
                data.action;

            if (
                accion === "create"
            ) {

                const resultado =
                    await crearUsuario(
                        data
                    );

                return respuesta(
                    200,
                    {
                        success: true,
                        action: "create",
                        usuario: resultado
                    }
                );
            }

            if (
                accion === "update"
            ) {

                const resultado =
                    await actualizarUsuario(
                        data,
                        administrador.uid
                    );

                return respuesta(
                    200,
                    {
                        success: true,
                        action: "update",
                        usuario: resultado
                    }
                );
            }

            if (
                accion === "delete"
            ) {

                const resultado =
                    await eliminarUsuario(
                        data.uid,
                        administrador.uid
                    );

                return respuesta(
                    200,
                    {
                        success: true,
                        action: "delete",
                        usuario: resultado
                    }
                );
            }

            return respuesta(
                400,
                {
                    success: false,
                    error:
                        "Acción no válida"
                }
            );

        } catch (error) {

            console.error(
                "Error manage-user:",
                error
            );

            switch (error.message) {

                case "NO_AUTH":

                    return respuesta(
                        401,
                        {
                            success: false,
                            error:
                                "No autenticado"
                        }
                    );

                case "NO_PROFILE":

                    return respuesta(
                        403,
                        {
                            success: false,
                            error:
                                "No se encontró el perfil del administrador"
                        }
                    );

                case "NOT_ADMIN":

                    return respuesta(
                        403,
                        {
                            success: false,
                            error:
                                "No tiene permisos de administrador"
                        }
                    );

                case "DISABLED":

                    return respuesta(
                        403,
                        {
                            success: false,
                            error:
                                "El administrador está deshabilitado"
                        }
                    );

                default:

                    return respuesta(
                        400,
                        {
                            success: false,
                            error:
                                error.message ||
                                "Error procesando la solicitud"
                        }
                    );
            }
        }
    };