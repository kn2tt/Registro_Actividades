const renderPersonal = (personal = []) => {

    return `

        <div class="d-flex justify-content-between align-items-center mb-4">

            <h2>
                Personal
            </h2>

            <button
                class="btn btn-primary"
                id="btnNuevoPersonal"
            >
                Nuevo Personal
            </button>

        </div>

        <div class="table-responsive">

            <table class="table table-bordered align-middle">

                <thead class="table-dark">

                    <tr>

                        <th width="30%">
                            Apellidos
                        </th>

                        <th width="30%">
                            Nombres
                        </th>

                        <th width="20%">
                            DNI / C.E.
                        </th>

                        <th width="20%">
                            Acciones
                        </th>

                    </tr>

                </thead>

                <tbody>

                    ${

                        personal.length === 0

                        ? `

                            <tr>

                                <td colspan="2" class="text-center">

                                    Sin registros

                                </td>

                            </tr>

                        `

                        :

                        personal.map(p => `

                            <tr>

                                <td>
                                    ${p.apellidos}
                                </td>

                                <td>
                                    ${p.nombres}
                                </td>

                                <td>
                                    ${p.dni}
                                </td>

                                <td>
                                    <button
                                        class="btn btn-warning btn-sm btnEditarPersonal"
                                        data-id="${p.id}"
                                    >
                                        Editar
                                    </button>
                                
                                    <button
                                        class="btn btn-danger btn-sm btnEliminarPersonal"
                                        data-id="${p.id}"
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
    renderPersonal
};