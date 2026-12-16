const safe = (value) =>
    value ?? "";

/* ========================================= */
/* RENDER MATERIALES */
/* ========================================= */

const renderMateriales = (
    materiales = []
) => {

    return `

        <div class="d-flex justify-content-between align-items-center mb-4">

            <div>

                <h2 class="mb-1">
                    Materiales
                </h2>

                <small class="text-muted">
                    Catálogo de materiales utilizados en las actividades
                </small>

            </div>


            <button
                class="btn btn-primary"
                id="btnNuevoMaterial"
            >
                Nuevo Material
            </button>

        </div>


        <div class="table-responsive">

            <table class="table table-bordered table-hover align-middle">

                <thead class="table-dark">

                    <tr>

                        <th>
                            Nombre
                        </th>

                        <th width="180">
                            Acciones
                        </th>

                    </tr>

                </thead>


                <tbody>

                    ${
                        materiales.length === 0

                        ?

                        `

                            <tr>

                                <td
                                    colspan="2"
                                    class="text-center text-muted py-4"
                                >

                                    Sin materiales registrados

                                </td>

                            </tr>

                        `

                        :

                        materiales.map(m => `

                            <tr>

                                <td>

                                    <strong>
                                        ${safe(m.nombre)}
                                    </strong>

                                </td>


                                <td>

                                    <button
                                        class="btn btn-warning btn-sm btnEditarMaterial"
                                        data-id="${m.id}"
                                    >
                                        Editar
                                    </button>


                                    <button
                                        class="btn btn-danger btn-sm btnEliminarMaterial"
                                        data-id="${m.id}"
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

    renderMateriales

};