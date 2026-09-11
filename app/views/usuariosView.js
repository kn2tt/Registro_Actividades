const renderUsuarios = (usuarios = []) => {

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

                    <th>Usuario</th>

                    <th>Nombres</th>

                    <th>Apellidos</th>

                    <th>Correo</th>

                    <th>Rol</th>

                    <th>Estado</th>

                    <th>Acciones</th>

                </tr>

            </thead>

            <tbody>

                ${
                    usuarios.length === 0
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
                    usuarios.map(u => `

                        <tr>

                            <td>
                                ${u.usuario || ""}
                            </td>

                            <td>
                                ${u.nombres || ""}
                            </td>

                            <td>
                                ${u.apellidos || ""}
                            </td>

                            <td>
                                ${u.correo || ""}
                            </td>

                            <td>
                                ${u.rol || ""}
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

                                <button
                                    class="btn btn-sm btn-danger btnEliminarUsuario"
                                    data-id="${u.id}"
                                >
                                    Eliminar
                                </button>

                            </td>

                        </tr>

                    `).join("")
                }

            </tbody>

        </table>

    </div>

    `;
};

export {
    renderUsuarios
};