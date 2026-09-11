// controllers/usuariosController.js

import Swal from "https://cdn.jsdelivr.net/npm/sweetalert2@11/+esm";

import {
    obtenerUsuarios,
    crearUsuario,
    eliminarUsuario,
    actualizarUsuario
} from "../services/usuarioService.js";

import {
    renderUsuarios
} from "../views/usuariosView.js";

const viewContainer =
    document.getElementById("viewContainer");

let usuarios = [];

/* ========================================= */
/* CARGAR USUARIOS */
/* ========================================= */

const cargarUsuarios = async () => {

    usuarios = await obtenerUsuarios();

    viewContainer.innerHTML =
        renderUsuarios(usuarios);

    activarEventos();
};

/* ========================================= */
/* EVENTOS */
/* ========================================= */

const activarEventos = () => {

    /* NUEVO */

    const btnNuevo =
        document.getElementById(
            "btnNuevoUsuario"
        );

    if (btnNuevo) {

        btnNuevo.addEventListener(
            "click",
            modalCrearUsuario
        );
    }

    /* ELIMINAR */

    const botonesEliminar =
        document.querySelectorAll(
            ".btnEliminarUsuario"
        );

    botonesEliminar.forEach(btn => {

        btn.addEventListener(
            "click",
            async () => {

                const id =
                    btn.dataset.id;

                const confirm =
                    await Swal.fire({

                        icon: "warning",

                        title:
                            "Eliminar usuario",

                        text:
                            "¿Desea continuar?",

                        showCancelButton: true

                    });

                if (
                    !confirm.isConfirmed
                ) {

                    return;
                }

                await eliminarUsuario(id);

                Swal.fire({

                    icon: "success",

                    title:
                        "Usuario eliminado",

                    timer: 1500,

                    showConfirmButton: false

                });

                cargarUsuarios();
            }
        );
    });

    /* EDITAR */

    const botonesEditar =
        document.querySelectorAll(
            ".btnEditarUsuario"
        );

    botonesEditar.forEach(btn => {

        btn.addEventListener(
            "click",
            () => {

                const id =
                    btn.dataset.id;

                const usuario =
                    usuarios.find(
                        u => u.id === id
                    );

                if (!usuario) {

                    return;
                }

                modalEditarUsuario(usuario);
            }
        );
    });
};

/* ========================================= */
/* MODAL CREAR */
/* ========================================= */

const modalCrearUsuario = async () => {

    const result =
        await Swal.fire({

            title: "Nuevo Usuario",

            width: "650px",

            confirmButtonText:
                "Crear Usuario",

            cancelButtonText:
                "Cancelar",

            showCancelButton: true,

            html: `

                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <div class="col-md-6">

                            <label
                                class="form-label fw-semibold"
                            >
                                Usuario
                            </label>

                            <input
                                id="swalUsuario"
                                class="form-control"
                                placeholder="Ej: dbenites"
                            >

                        </div>

                        <div class="col-md-6">

                            <label
                                class="form-label fw-semibold"
                            >
                                Contraseña
                            </label>

                            <input
                                id="swalPassword"
                                type="password"
                                class="form-control"
                                placeholder="********"
                            >

                        </div>

                        <div class="col-md-6">

                            <label
                                class="form-label fw-semibold"
                            >
                                Nombres
                            </label>

                            <input
                                id="swalNombres"
                                class="form-control"
                                placeholder="Juan Carlos"
                            >

                        </div>

                        <div class="col-md-6">

                            <label
                                class="form-label fw-semibold"
                            >
                                Apellidos
                            </label>

                            <input
                                id="swalApellidos"
                                class="form-control"
                                placeholder="Pérez Gómez"
                            >

                        </div>

                        <div class="col-md-12">

                            <label
                                class="form-label fw-semibold"
                            >
                                Correo electrónico
                            </label>

                            <input
                                id="swalCorreo"
                                type="email"
                                class="form-control"
                                placeholder="ejemplo@correo.com"
                            >

                        </div>

                        <div class="col-md-12">

                            <label
                                class="form-label fw-semibold"
                            >
                                Rol
                            </label>

                            <select
                                id="swalRol"
                                class="form-select"
                            >

                                <option value="usuario">
                                    Usuario
                                </option>

                                <option value="admin">
                                    Administrador
                                </option>

                            </select>

                        </div>

                    </div>

                </div>

            `,

            focusConfirm: false,

            preConfirm: async () => {

                const usuario =
                    document
                        .getElementById(
                            "swalUsuario"
                        )
                        .value
                        .trim()
                        .toLowerCase();

                const nombres =
                    document
                        .getElementById(
                            "swalNombres"
                        )
                        .value
                        .trim();

                const apellidos =
                    document
                        .getElementById(
                            "swalApellidos"
                        )
                        .value
                        .trim();

                const correo =
                    document
                        .getElementById(
                            "swalCorreo"
                        )
                        .value
                        .trim()
                        .toLowerCase();

                const password =
                    document
                        .getElementById(
                            "swalPassword"
                        )
                        .value
                        .trim();

                const rol =
                    document
                        .getElementById(
                            "swalRol"
                        )
                        .value;

                if (
                    !usuario ||
                    !nombres ||
                    !apellidos ||
                    !correo ||
                    !password
                ) {

                    Swal.showValidationMessage(
                        "Complete todos los campos"
                    );

                    return false;
                }

                const emailRegex =
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (
                    !emailRegex.test(correo)
                ) {

                    Swal.showValidationMessage(
                        "Ingrese un correo electrónico válido"
                    );

                    return false;
                }

                return {

                    usuario,

                    nombres,

                    apellidos,

                    correo,

                    password,

                    rol,

                    estado: true

                };
            }
        });

    if (
        !result.isConfirmed
    ) {

        return;
    }

    try {

    await crearUsuario(
        result.value
    );

    Swal.fire({

        icon: "success",

        title:
            "Usuario creado",

        text:
            `${result.value.nombres} ${result.value.apellidos}`,

        timer: 1500,

        showConfirmButton: false

    });

    cargarUsuarios();

    } catch (error) {

        console.error(
            "Error creando usuario:",
            error
        );

        let mensaje =
            error.message ||
            "No se pudo crear el usuario";

        if (
            mensaje.includes(
                "password-does-not-meet-requirements"
            )
        ) {

            mensaje =
                "La contraseña no cumple con los requisitos de seguridad establecidos por Firebase.";

        } else if (
            mensaje.includes(
                "email-already-exists"
            )
        ) {

            mensaje =
                "El correo electrónico ya está registrado.";

        } else if (
            mensaje.includes(
                "invalid-email"
            )
        ) {

            mensaje =
                "El correo electrónico no es válido.";

        } else if (
            mensaje.includes(
                "email-already-in-use"
            )
        ) {

            mensaje =
                "El correo electrónico ya está registrado.";

        }

        await Swal.fire({

            icon: "error",

            title:
                "No se pudo crear el usuario",

            text:
                mensaje

        });
    }
};

/* ========================================= */
/* MODAL EDITAR */
/* ========================================= */

const modalEditarUsuario = async (
    usuario
) => {

    const result =
        await Swal.fire({

            title:
                "Editar Usuario",

            width:
                "650px",

            confirmButtonText:
                "Guardar Cambios",

            cancelButtonText:
                "Cancelar",

            showCancelButton:
                true,

            html: `

                <div class="container-fluid text-start">

                    <div class="row g-3">

                        <div class="col-md-6">

                            <label
                                class="form-label fw-semibold"
                            >
                                Usuario
                            </label>

                            <input
                                id="editUsuario"
                                class="form-control"
                                value="${usuario.usuario}"
                                readonly
                            >

                        </div>

                        <div class="col-md-6">

                            <label
                                class="form-label fw-semibold"
                            >
                                Nueva Contraseña
                            </label>

                            <input
                                id="editPassword"
                                type="password"
                                class="form-control"
                                placeholder="Opcional"
                            >

                        </div>

                        <div class="col-md-6">

                            <label
                                class="form-label fw-semibold"
                            >
                                Nombres
                            </label>

                            <input
                                id="editNombres"
                                class="form-control"
                                value="${usuario.nombres || ""}"
                            >

                        </div>

                        <div class="col-md-6">

                            <label
                                class="form-label fw-semibold"
                            >
                                Apellidos
                            </label>

                            <input
                                id="editApellidos"
                                class="form-control"
                                value="${usuario.apellidos || ""}"
                            >

                        </div>

                        <div class="col-md-12">

                            <label
                                class="form-label fw-semibold"
                            >
                                Correo electrónico
                            </label>

                            <input
                                id="editCorreo"
                                type="email"
                                class="form-control"
                                value="${usuario.correo || ""}"
                                placeholder="ejemplo@correo.com"
                            >

                        </div>

                        <div class="col-md-6">

                            <label
                                class="form-label fw-semibold"
                            >
                                Rol
                            </label>

                            <select
                                id="editRol"
                                class="form-select"
                            >

                                <option
                                    value="usuario"
                                    ${
                                        usuario.rol === "usuario"
                                            ? "selected"
                                            : ""
                                    }
                                >
                                    Usuario
                                </option>

                                <option
                                    value="admin"
                                    ${
                                        usuario.rol === "admin"
                                            ? "selected"
                                            : ""
                                    }
                                >
                                    Administrador
                                </option>

                            </select>

                        </div>

                        <div class="col-md-6">

                            <label
                                class="form-label fw-semibold"
                            >
                                Estado
                            </label>

                            <select
                                id="editEstado"
                                class="form-select"
                            >

                                <option
                                    value="true"
                                    ${
                                        usuario.estado
                                            ? "selected"
                                            : ""
                                    }
                                >
                                    Activo
                                </option>

                                <option
                                    value="false"
                                    ${
                                        !usuario.estado
                                            ? "selected"
                                            : ""
                                    }
                                >
                                    Inactivo
                                </option>

                            </select>

                        </div>

                    </div>

                </div>

            `,

            focusConfirm: false,

            preConfirm: async () => {

                const nombres =
                    document
                        .getElementById(
                            "editNombres"
                        )
                        .value
                        .trim();

                const apellidos =
                    document
                        .getElementById(
                            "editApellidos"
                        )
                        .value
                        .trim();

                const correo =
                    document
                        .getElementById(
                            "editCorreo"
                        )
                        .value
                        .trim()
                        .toLowerCase();

                const rol =
                    document
                        .getElementById(
                            "editRol"
                        )
                        .value;

                const estado =
                    document
                        .getElementById(
                            "editEstado"
                        )
                        .value === "true";

                const password =
                    document
                        .getElementById(
                            "editPassword"
                        )
                        .value
                        .trim();

                if (
                    !nombres ||
                    !apellidos ||
                    !correo
                ) {

                    Swal.showValidationMessage(
                        "Complete todos los campos"
                    );

                    return false;
                }

                const emailRegex =
                    /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (
                    !emailRegex.test(correo)
                ) {

                    Swal.showValidationMessage(
                        "Ingrese un correo electrónico válido"
                    );

                    return false;
                }

                const data = {

                    nombres,

                    apellidos,

                    correo,

                    rol,

                    estado

                };

                if (password) {

                    data.password =
                        password;
                }

                return data;
            }
        });

    if (
        !result.isConfirmed
    ) {

        return;
    }

    try {

    await actualizarUsuario(
        usuario.id,
        result.value
    );

    Swal.fire({

        icon: "success",

        title:
            "Usuario actualizado",

        timer: 1500,

        showConfirmButton: false

    });

    cargarUsuarios();

    } catch (error) {

        console.error(
            "Error actualizando usuario:",
            error
        );

        let mensaje =
            error.message ||
            "No se pudo actualizar el usuario";

        if (
            mensaje.includes(
                "password-does-not-meet-requirements"
            )
        ) {

            mensaje =
                "La nueva contraseña no cumple con los requisitos de seguridad establecidos por Firebase.";

        } else if (
            mensaje.includes(
                "email-already-exists"
            )
        ) {

            mensaje =
                "El correo electrónico ya está registrado.";

        } else if (
            mensaje.includes(
                "invalid-email"
            )
        ) {

            mensaje =
                "El correo electrónico no es válido.";

        }

        await Swal.fire({

            icon: "error",

            title:
                "No se pudo actualizar el usuario",

            text:
                mensaje

        });
    }
};

export {
    cargarUsuarios
};