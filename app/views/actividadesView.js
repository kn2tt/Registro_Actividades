const safe = (v) => v ?? "";


// =========================================
// ESCAPAR HTML
// =========================================

const escaparHTML = (valor) => {

    return String(valor ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

};


// =========================================
// FORMATEAR EQUIPO INDIVIDUAL
// =========================================

const formatearEquipo = (e) => {

    return `

        <div class="registro-item">

            <div class="registro-item-titulo">

                ${escaparHTML(e.nombre || "-")}

            </div>

            <div class="registro-item-detalle">

                <span>
                    PN:
                    ${escaparHTML(e.partNumber || "-")}
                </span>

                <span>
                    SN:
                    ${escaparHTML(e.serialNumber || "-")}
                </span>

            </div>

        </div>

    `;

};


// =========================================
// FORMATEAR MATERIAL INDIVIDUAL
// =========================================

const formatearMaterial = (m) => {

    return `

        <div class="registro-item">

            <div class="registro-item-titulo">

                ${escaparHTML(m.nombre || "-")}

            </div>

            <div class="registro-item-detalle">

                <span>
                    Tipo:
                    ${escaparHTML(m.tipo || "-")}
                </span>

                <span>
                    Medida:
                    ${escaparHTML(m.medida || "-")}
                </span>

                <span>
                    Cant:
                    ${escaparHTML(m.cantidad || "-")}
                </span>

            </div>

        </div>

    `;

};


// =========================================
// FORMATEAR LISTA COMPACTA
// =========================================

const formatearListaCompacta = (
    items = [],
    tipo = "equipo"
) => {

    if (!Array.isArray(items) || items.length === 0) {

        return `
            <span class="text-muted">
                -
            </span>
        `;

    }


    const formatear =
        tipo === "material"
            ? formatearMaterial
            : formatearEquipo;


    // =====================================
    // SOLO UN ELEMENTO
    // =====================================

    if (items.length === 1) {

        return `

            <div class="registro-lista">

                ${formatear(items[0])}

            </div>

        `;

    }


    // =====================================
    // VARIOS ELEMENTOS
    // =====================================

    const primero =
        formatear(items[0]);


    const restantes =
        items
            .slice(1)
            .map(formatear)
            .join("");


    const id =
        `registro-${Math.random()
            .toString(36)
            .substring(2, 10)}`;


    return `

        <div
            class="registro-lista"
            data-registro-lista="${id}"
        >

            <!-- PRIMER REGISTRO -->

            <div class="registro-visible">

                ${primero}

            </div>


            <!-- REGISTROS OCULTOS -->

            <div
                class="registro-oculto"
                id="${id}"
                style="display:none;"
            >

                ${restantes}

            </div>


            <!-- BOTÓN -->

            <button
                type="button"
                class="btn-mostrar-registros"
                data-target="${id}"
            >

                +${items.length - 1} más

            </button>

        </div>

    `;

};


// =========================================
// RENDER ACTIVIDADES
// =========================================

const renderActividades = (
    actividades = []
) => {

    return `

    <div class="d-flex justify-content-between align-items-center mb-3">

        <h2 class="m-0">
            Actividades
        </h2>

        <button
            id="btnExportarExcel"
            class="btn btn-success"
        >
            Exportar Excel
        </button>

    </div>


    <!-- ===================================== -->
    <!-- BUSCADOR -->
    <!-- ===================================== -->

    <div class="row mb-3">

        <div class="col-md-9">

            <div class="position-relative">

                <input
                    type="text"
                    id="buscadorActividad"
                    class="form-control"
                    placeholder="Buscar en actividades, equipos, materiales, Part Number, site..."
                    autocomplete="off"
                >

            </div>

        </div>

    </div>


    <!-- ===================================== -->
    <!-- TABLA -->
    <!-- ===================================== -->

    <div class="table-container">

        <table class="table table-hover table-striped align-middle">

            <thead class="table-dark">

                <tr>

                    <th>Fecha</th>

                    <th>Registrado por</th>

                    <th>Cliente</th>

                    <th>Proyecto</th>

                    <th>Site</th>

                    <th>Equipos</th>

                    <th>Materiales</th>

                    <th>Estado</th>

                    <th>Evidencias</th>

                    <th>Acciones</th>

                </tr>

            </thead>


            <tbody>

                ${
                    actividades.length === 0

                    ? `

                        <tr>

                            <td
                                colspan="10"
                                class="text-center py-4"
                            >

                                Sin actividades

                            </td>

                        </tr>

                    `

                    :

                    actividades.map(a => {

                        const evidencias =
                            a.evidencias || [];

                        const equipoManual =
                            Array.isArray(a.equipos)
                            &&
                            a.equipos.some(
                                equipo =>
                                    equipo.equipoManual === true
                            );

                        const cliente =

                            a.cliente?.otro

                            ||

                            (
                                a.cliente?.seleccionado !== "otro"

                                    ? a.cliente?.seleccionado

                                    : ""
                            );


                        const proyecto =

                            a.proyecto?.seleccionado

                            ||

                            a.proyecto?.otro

                            ||

                            "";


                        return `

                        <tr
                            data-actividad-id="${a.id}"
                        >

                            <!-- FECHA -->

                            <td>

                                ${escaparHTML(a.fecha)}

                            </td>


                            <!-- REGISTRADO POR -->

                            <td>

                                ${escaparHTML(
                                    a.registradoPor?.usuario
                                    ||
                                    a.usuario
                                    ||
                                    "-"
                                )}

                            </td>


                            <!-- CLIENTE -->

                            <td>

                                ${escaparHTML(
                                    cliente || "-"
                                )}

                            </td>


                            <!-- PROYECTO -->

                            <td>

                                ${escaparHTML(
                                    proyecto || "-"
                                )}

                            </td>


                            <!-- SITE -->

                            <td
                                class="${
                                    a.siteManual === true
                                        ? "table-warning"
                                        : ""
                                }"
                            >

                                ${escaparHTML(
                                    a.site?.nombre || "-"
                                )}

                                ${
                                    a.siteManual === true

                                    ? `

                                        <span
                                            class="ms-1 text-secondary"
                                            data-bs-toggle="tooltip"
                                            data-bs-placement="top"
                                            title="Site ingresado manualmente. Requiere normalización."
                                            style="
                                                cursor: help;
                                                font-size: 0.9rem;
                                            "
                                        >
                                            ⓘ
                                        </span>

                                    `

                                    : ""
                                }

                            </td>


                            <!-- ================================= -->
                            <!-- EQUIPOS -->
                            <!-- ================================= -->

                            <td
                                class="
                                    celda-registros
                                    ${equipoManual ? "table-warning" : ""}
                                "
                            >

                                ${formatearListaCompacta(
                                    a.equipos,
                                    "equipo"
                                )}

                                ${
                                    equipoManual
                                        ? `
                                            <div class="mt-1">

                                                <span
                                                    class="text-secondary"
                                                    data-bs-toggle="tooltip"
                                                    data-bs-placement="top"
                                                    title="Uno o más equipos fueron ingresados manualmente. Requieren normalización."
                                                    style="
                                                        cursor: help;
                                                        font-size: 0.9rem;
                                                    "
                                                >
                                                    ⓘ
                                                </span>

                                            </div>
                                        `
                                        : ""
                                }

                            </td>


                            <!-- ================================= -->
                            <!-- MATERIALES -->
                            <!-- ================================= -->

                            <td
                                class="celda-registros"
                            >

                                ${formatearListaCompacta(
                                    a.materiales,
                                    "material"
                                )}

                            </td>


                            <!-- ESTADO -->

                            <td>

                                ${
                                    a.culminado === "si"

                                    ? `

                                        <span class="badge bg-success">

                                            Culminado

                                        </span>

                                    `

                                    : `

                                        <span class="badge bg-warning text-dark">

                                            En proceso

                                        </span>

                                    `
                                }

                            </td>


                            <!-- EVIDENCIAS -->

                            <td>

                                <button
                                    class="btn btn-sm btn-primary btn-evidencias"
                                    data-urls='${JSON.stringify(evidencias)}'
                                >

                                    Ver (${evidencias.length})

                                </button>

                            </td>


                            <!-- ACCIONES -->

                            <td>

                                <div class="d-flex gap-1">

                                    <button
                                        class="btn btn-sm btn-primary btn-detalle"
                                        data-id="${a.id}"
                                    >

                                        Ver

                                    </button>


                                    <button
                                        class="btn btn-sm btn-danger"
                                        onclick="eliminarActividad('${a.id}')"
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

    <!-- ===================================== -->
    <!-- PAGINACIÓN -->
    <!-- ===================================== -->

    <div
        id="paginacionActividades"
        class="d-flex flex-wrap justify-content-between align-items-center gap-2 mt-3 mb-3"
    ></div>

    `;

};


// =========================================
// EVENTOS DE DESPLEGAR / OCULTAR
// =========================================

const activarEventosRegistros = () => {

    const botones =
        document.querySelectorAll(
            ".btn-mostrar-registros"
        );


    botones.forEach(btn => {

        btn.addEventListener(
            "click",
            () => {

                const targetId =
                    btn.dataset.target;


                const contenido =
                    document.getElementById(
                        targetId
                    );


                if (!contenido) return;


                const abierto =
                    contenido.style.display !== "none";


                if (abierto) {

                    contenido.style.display =
                        "none";


                    const cantidad =
                        contenido.querySelectorAll(
                            ".registro-item"
                        ).length;


                    btn.textContent =
                        `+${cantidad} más`;

                } else {

                    contenido.style.display =
                        "block";


                    btn.textContent =
                        "Ocultar";

                }

            }
        );

    });

};


// =========================================
// EXPORTAR
// =========================================

export {

    renderActividades,

    activarEventosRegistros

};