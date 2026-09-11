const renderClientes = (
    clientes = [],
    proyectos = [],
    sites = []
) => {

    return `

        <div class="d-flex justify-content-between align-items-center mb-4">

            <h2>
                Clientes
            </h2>

            <button
                class="btn btn-primary"
                id="btnNuevoCliente"
            >
                Nuevo Cliente
            </button>

        </div>

        <div class="table-responsive">

            <table class="table table-bordered table-hover align-middle">

                <thead class="table-dark">

                    <tr>

                        <th width="180">
                            RUC
                        </th>

                        <th>
                            Nombre
                        </th>

                        <th width="420">
                            Acciones
                        </th>

                    </tr>

                </thead>

                <tbody>

                    ${

                        clientes.length === 0

                        ? `

                            <tr>

                                <td
                                    colspan="3"
                                    class="text-center"
                                >
                                    Sin registros
                                </td>

                            </tr>

                        `

                        :

                        clientes.map(c => {

                            const cantidadProyectos =
                                proyectos.filter(
                                    p => p.cliente === c.nombre
                                ).length;

                            const cantidadSites =
                                sites.filter(
                                    s => s.clienteNombre === c.nombre
                                ).length;

                            return `

                                <tr>

                                    <td>
                                        ${c.ruc || "-"}
                                    </td>

                                    <td>
                                        ${c.nombre}
                                    </td>

                                    <td>

                                        <div class="d-flex gap-2 flex-wrap">

                                            <button
                                                class="btn btn-info btn-sm btnGestionarProyectos"
                                                data-cliente="${c.nombre}"
                                            >
                                                Proyectos
                                                <span class="badge bg-light text-dark ms-1">
                                                    ${cantidadProyectos}
                                                </span>
                                            </button>

                                            <button
                                                class="btn btn-success btn-sm btnGestionarSites"
                                                data-cliente="${c.nombre}"
                                            >
                                                Sites
                                                <span class="badge bg-light text-dark ms-1">
                                                    ${cantidadSites}
                                                </span>
                                            </button>

                                            <button
                                                class="btn btn-warning btn-sm btnEditarCliente"
                                                data-id="${c.id}"
                                            >
                                                Editar
                                            </button>

                                            <button
                                                class="btn btn-danger btn-sm btnEliminarCliente"
                                                data-id="${c.id}"
                                            >
                                                Eliminar
                                            </button>

                                        </div>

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
    renderClientes
};