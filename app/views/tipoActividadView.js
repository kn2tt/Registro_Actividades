const renderTipoActividad = (
    tipoActividad = []
) => {

    return `
        <div class="d-flex justify-content-between align-items-center mb-4">

            <h2>
                Tipo de Actividades
            </h2>

            <button
                class="btn btn-primary"
                id="btnNuevoTipoActividad"
            >
                Nuevo Tipo de Actividad
            </button>

        </div>

        <div class="table-responsive">

            <table class="table table-bordered table-hover align-middle">

                <thead class="table-dark">

                    <tr>

                        <th width="180">
                            Tipo de Actividad
                        </th>

                        <th width="180">
                            Acciones
                        </th>

                    </tr>

                </thead>

                <tbody>

                    ${

                        tipoActividad.length === 0

                        ? `

                            <tr>

                                <td colspan="3" class="text-center">
                                    Sin registros
                                </td>

                            </tr>

                        `

                        :

                        tipoActividad.map(t => `
                            
                            <tr>

                                <td>
                                    ${t.nombre}
                                </td>

                                <td>

                                    <button
                                        class="btn btn-warning btn-sm btnEditarTipoActividad"
                                        data-id="${t.id}"
                                    >
                                        Editar
                                    </button>

                                    <button
                                        class="btn btn-danger btn-sm btnEliminarTipoActividad"
                                        data-id="${t.id}"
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
    renderTipoActividad
};
