import { auth } from "../config/firebase.js";


const renderUsuarios = (usuarios = []) => {

    const usuariosOrdenados =
        [...usuarios].sort((a, b) => {

            /* ========================================= */
            /* ADMINISTRADORES PRIMERO */
            /* ========================================= */

            const rolA =
                (a.rol || "")
                    .toLowerCase();

            const rolB =
                (b.rol || "")
                    .toLowerCase();

            const prioridadA =
                rolA === "admin"
                    ? 0
                    : 1;

            const prioridadB =
                rolB === "admin"
                    ? 0
                    : 1;

            if (prioridadA !== prioridadB) {

                return prioridadA - prioridadB;

            }


            /* ========================================= */
            /* ORDENAR POR APELLIDOS */
            /* ========================================= */

            const apellidosA =
                (a.apellidos || "")
                    .trim();

            const apellidosB =
                (b.apellidos || "")
                    .trim();

            const comparacionApellidos =
                apellidosA.localeCompare(
                    apellidosB,
                    "es",
                    {
                        sensitivity: "base"
                    }
                );

            if (comparacionApellidos !== 0) {

                return comparacionApellidos;

            }


            /* ========================================= */
            /* SI COINCIDE EL APELLIDO → NOMBRES */
            /* ========================================= */

            const nombresA =
                (a.nombres || "")
                    .trim();

            const nombresB =
                (b.nombres || "")
                    .trim();

            const comparacionNombres =
                nombresA.localeCompare(
                    nombresB,
                    "es",
                    {
                        sensitivity: "base"
                    }
                );

            if (comparacionNombres !== 0) {

                return comparacionNombres;

            }


            /* ========================================= */
            /* SI TAMBIÉN COINCIDE → USUARIO */
            /* ========================================= */

            return (a.usuario || "")
                .localeCompare(
                    b.usuario || "",
                    "es",
                    {
                        sensitivity: "base"
                    }
                );

        });


    return `

    <div class="d-flex justify-content-between align-items-center mb-4">

        <h2>
            Usuarios
        </h2>

        <button
            class="btn btn-primary"
            id="btnNuevoUsuario"
        >
            Nuevo Usuario
        </button>

    </div>

    <div class="table-responsive">

        <table class="table table-bordered align-middle">

            <thead class="table-dark">

                <tr>

                    <th>Apellidos</th>

                    <th>Nombres</th>

                    <th>Usuario</th>

                    <th>Correo</th>

                    <th>Rol</th>

                    <th>Estado</th>

                    <th>Acciones</th>

                </tr>

            </thead>

            <tbody>

                ${
                    usuariosOrdenados.length === 0
                    ? `
                        <tr>

                            <td
                                colspan="7"
                                class="text-center"
                            >
                                Sin usuarios
                            </td>

                        </tr>
                    `
                    :
                    usuariosOrdenados.map(u => {

                        const esUsuarioActual =
                            u.id === auth.currentUser?.uid;

                        const rol =
                            (u.rol || "")
                                .toLowerCase();

                        const etiquetaRol =
                            rol === "admin"
                                ? "Administrador"
                                : "Usuario";

                        const claseRol =
                            rol === "admin"
                                ? "bg-primary"
                                : "bg-secondary";


                        return `

                        <tr>

                            <td>
                                ${u.apellidos || ""}
                            </td>

                            <td>
                                ${u.nombres || ""}
                            </td>

                            <td>
                                ${u.usuario || ""}
                            </td>

                            <td>
                                ${u.correo || ""}
                            </td>

                            <td>

                                <span class="badge ${claseRol}">
                                    ${etiquetaRol}
                                </span>

                            </td>

                            <td>

                                ${
                                    u.estado
                                    ? `
                                        <span class="badge bg-success">
                                            Activo
                                        </span>
                                    `
                                    : `
                                        <span class="badge bg-danger">
                                            Inactivo
                                        </span>
                                    `
                                }

                            </td>

                            <td>

                                <button
                                    class="btn btn-sm btn-warning btnEditarUsuario"
                                    data-id="${u.id}"
                                >
                                    Editar
                                </button>

                                ${
                                    esUsuarioActual
                                    ? ""
                                    : `
                                        <button
                                            class="btn btn-sm btn-danger btnEliminarUsuario"
                                            data-id="${u.id}"
                                        >
                                            Eliminar
                                        </button>
                                    `
                                }

                            </td>

                        </tr>

                        `;

                    }).join("")
                }

            </tbody>

        </table>

    </div>

    `;
};

export {
    renderUsuarios
};