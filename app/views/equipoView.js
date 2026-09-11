const safe = (value) =>
    value ?? "";


/* ========================================= */
/* RENDER EQUIPOS */
/* ========================================= */

const renderEquipos = (
    equipos = []
) => {

    return `

        <div class="d-flex justify-content-between align-items-center mb-4">

            <div>

                <h2 class="mb-1">
                    Equipos
                </h2>

                <small class="text-muted">
                    Catálogo de equipos utilizados en las actividades
                </small>

            </div>


            <button
                class="btn btn-primary"
                id="btnNuevoEquipo"
            >
                Nuevo Equipo
            </button>

        </div>


        <div class="table-responsive">

            <table class="table table-bordered table-hover align-middle">

                <thead class="table-dark">

                    <tr>

                        <th>
                            Equipo
                        </th>

                        <th>
                            Part Number
                        </th>

                        <th>
                            Serial Number
                        </th>

                        <th width="180">
                            Acciones
                        </th>

                    </tr>

                </thead>


                <tbody>

                    ${
                        equipos.length === 0

                        ?

                        `

                            <tr>

                                <td
                                    colspan="4"
                                    class="text-center text-muted py-4"
                                >

                                    Sin equipos registrados

                                </td>

                            </tr>

                        `

                        :

                        equipos.map(e => `

                            <tr>

                                <td>

                                    <strong>
                                        ${safe(e.nombre)}
                                    </strong>

                                </td>


                                <td>

                                    ${safe(e.partNumber) || "-"}

                                </td>


                                <td>

                                    ${
                                        e.tieneSerial === true

                                        ?

                                        `
                                            <span class="badge bg-success">
                                                Sí
                                            </span>
                                        `

                                        :

                                        `
                                            <span class="badge bg-secondary">
                                                No
                                            </span>
                                        `
                                    }

                                </td>


                                <td>

                                    <button
                                        class="btn btn-warning btn-sm btnEditarEquipo"
                                        data-id="${e.id}"
                                    >
                                        Editar
                                    </button>


                                    <button
                                        class="btn btn-danger btn-sm btnEliminarEquipo"
                                        data-id="${e.id}"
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

    renderEquipos

};