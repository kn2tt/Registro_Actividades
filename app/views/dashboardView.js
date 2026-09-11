// ======================================================
// ESTADO GLOBAL DASHBOARD
// ======================================================

let dashboardState = {

    filtroTiempo: "mes",

    cliente: "todos",

    site: "todos",

    proyecto: "todos",

    tipoFecha: "rango",

    fechaExacta: "",

    fechaDesde: "",

    fechaHasta: ""

};


// ======================================================
// INSTANCIAS DE CHARTS
// ======================================================

let chartClientesInstance = null;

let chartDiasInstance = null;

let chartEstadoInstance = null;


// ======================================================
// PARSEAR FECHA
// ======================================================

const parseDate = (actividad) => {

    if (actividad?.fecha) {

        const partes =
            String(actividad.fecha).split("-");

        if (partes.length === 3) {

            const [y, m, d] = partes;

            return new Date(
                Number(y),
                Number(m) - 1,
                Number(d)
            );
        }
    }

    if (actividad?.createdAt?.seconds) {

        return new Date(
            actividad.createdAt.seconds * 1000
        );
    }

    return null;
};


// ======================================================
// FORMATEAR FECHA A YYYY-MM-DD
// ======================================================

const formatearFechaInput = (date) => {

    const y =
        date.getFullYear();

    const m =
        String(
            date.getMonth() + 1
        ).padStart(2, "0");

    const d =
        String(
            date.getDate()
        ).padStart(2, "0");

    return `${y}-${m}-${d}`;
};


// ======================================================
// CLIENTE
// ======================================================

const getCliente = (a) => {

    return (

        a?.cliente?.seleccionado?.trim()

        ||

        a?.cliente?.otro?.trim()

        ||

        "Sin cliente"

    );
};


// ======================================================
// SITE
// ======================================================

const getSite = (a) => {

    return (

        a?.site?.nombre?.trim()

        ||

        "Sin site"

    );
};


// ======================================================
// PROYECTO
// ======================================================

const getProyecto = (a) => {

    return (

        a?.proyecto?.seleccionado?.trim()

        ||

        a?.proyecto?.otro?.trim()

        ||

        ""

    );
};


// ======================================================
// FILTRO POR TIEMPO
// ======================================================

const filtrarPorTiempo = (
    actividades,
    tipo
) => {

    const now =
        new Date();

    const inicioHoy =
        new Date(now);

    inicioHoy.setHours(
        0,
        0,
        0,
        0
    );


    // ------------------------------
    // SEMANA ACTUAL
    // ------------------------------

    if (tipo === "semana") {

        const inicioSemana =
            new Date(inicioHoy);

        const dia =
            inicioSemana.getDay();

        inicioSemana.setDate(
            inicioSemana.getDate() - dia
        );

        const finSemana =
            new Date(inicioSemana);

        finSemana.setDate(
            finSemana.getDate() + 7
        );

        return actividades.filter(a => {

            const fecha =
                parseDate(a);

            if (!fecha) return false;

            return (
                fecha >= inicioSemana &&
                fecha < finSemana
            );
        });
    }


    // ------------------------------
    // MES ACTUAL
    // ------------------------------

    if (tipo === "mes") {

        return actividades.filter(a => {

            const fecha =
                parseDate(a);

            if (!fecha) return false;

            return (

                fecha.getMonth() ===
                now.getMonth()

                &&

                fecha.getFullYear() ===
                now.getFullYear()

            );
        });
    }


    // ------------------------------
    // ÚLTIMOS 90 DÍAS
    // ------------------------------

    if (tipo === "90dias") {

        const inicio =
            new Date(inicioHoy);

        inicio.setDate(
            inicio.getDate() - 89
        );

        return actividades.filter(a => {

            const fecha =
                parseDate(a);

            if (!fecha) return false;

            return (
                fecha >= inicio &&
                fecha <= inicioHoy
            );
        });
    }


    // ------------------------------
    // ESTE AÑO
    // ------------------------------

    if (tipo === "año") {

        return actividades.filter(a => {

            const fecha =
                parseDate(a);

            if (!fecha) return false;

            return (
                fecha.getFullYear() ===
                now.getFullYear()
            );
        });
    }


    // ------------------------------
    // TODO
    // ------------------------------

    if (tipo === "todo") {

        return actividades;
    }


    // ------------------------------
    // PERSONALIZADO
    // ------------------------------

    if (tipo === "personalizado") {

        if (
            dashboardState.tipoFecha ===
            "exacta"
        ) {

            if (
                !dashboardState.fechaExacta
            ) {
                return actividades;
            }

            return actividades.filter(a => {

                return (
                    a.fecha ===
                    dashboardState.fechaExacta
                );
            });
        }


        const desde =
            dashboardState.fechaDesde
                ? new Date(
                    dashboardState.fechaDesde +
                    "T00:00:00"
                )
                : null;

        const hasta =
            dashboardState.fechaHasta
                ? new Date(
                    dashboardState.fechaHasta +
                    "T23:59:59"
                )
                : null;


        return actividades.filter(a => {

            const fecha =
                parseDate(a);

            if (!fecha) return false;

            if (
                desde &&
                fecha < desde
            ) {
                return false;
            }

            if (
                hasta &&
                fecha > hasta
            ) {
                return false;
            }

            return true;
        });
    }


    return actividades;
};


// ======================================================
// FILTRO CLIENTE
// ======================================================

const filtrarPorCliente = (
    actividades,
    cliente
) => {

    if (
        !cliente ||
        cliente === "todos"
    ) {
        return actividades;
    }

    return actividades.filter(
        a =>
            getCliente(a) === cliente
    );
};


// ======================================================
// FILTRO SITE
// ======================================================

const filtrarPorSite = (
    actividades,
    site
) => {

    if (
        !site ||
        site === "todos"
    ) {
        return actividades;
    }

    return actividades.filter(
        a =>
            getSite(a) === site
    );
};


// ======================================================
// FILTRO PROYECTO
// ======================================================

const filtrarPorProyecto = (
    actividades,
    proyecto
) => {

    if (
        !proyecto ||
        proyecto === "todos"
    ) {
        return actividades;
    }

    return actividades.filter(
        a =>
            getProyecto(a) === proyecto
    );
};


// ======================================================
// AGRUPAR CLIENTES
// ======================================================

const agruparPorCliente = (
    actividades
) => {

    const map = {};

    actividades.forEach(a => {

        const cliente =
            getCliente(a);

        map[cliente] =
            (map[cliente] || 0) + 1;
    });

    return Object.entries(map)
        .sort(
            (a, b) =>
                b[1] - a[1]
        );
};


// ======================================================
// AGRUPAR POR DÍA
// ======================================================

const agruparPorDia = (
    actividades
) => {

    const map = {};

    actividades.forEach(a => {

        const fecha =
            parseDate(a);

        if (!fecha) return;

        const key =
            formatearFechaInput(fecha);

        map[key] =
            (map[key] || 0) + 1;
    });

    return Object.entries(map)
        .sort(
            (a, b) =>
                a[0].localeCompare(b[0])
        );
};


// ======================================================
// ESTADOS
// ======================================================

const obtenerEstadoActividades = (
    actividades
) => {

    let culminadas = 0;

    let proceso = 0;


    actividades.forEach(a => {

        const estado =
            String(
                a?.culminado || ""
            )
            .toLowerCase();


        if (
            estado === "si"
        ) {

            culminadas++;

        } else {

            proceso++;
        }
    });


    return {

        culminadas,

        proceso
    };
};


// ======================================================
// PERSONAL
// ======================================================

const getPersonalParticipacion = (
    actividades
) => {

    const map = {};


    actividades.forEach(a => {

        const personal = [];


        if (
            a?.personal?.seleccionados
        ) {

            const seleccionados =
                String(
                    a.personal.seleccionados
                )
                .split(",");


            seleccionados.forEach(
                nombre => {

                    const n =
                        nombre.trim();

                    if (n) {

                        personal.push(n);
                    }
                }
            );
        }


        if (
            a?.personal?.otro
        ) {

            const otros =
                String(
                    a.personal.otro
                )
                .split(",");


            otros.forEach(
                nombre => {

                    const n =
                        nombre.trim();

                    if (n) {

                        personal.push(n);
                    }
                }
            );
        }


        personal.forEach(
            nombre => {

                map[nombre] =
                    (map[nombre] || 0) + 1;
            }
        );
    });


    return Object.entries(map)
        .sort(
            (a, b) =>
                b[1] - a[1]
        );
};


// ======================================================
// APLICAR TODOS LOS FILTROS
// ======================================================

const obtenerActividadesFiltradas = (
    actividades
) => {

    let resultado =
        filtrarPorTiempo(
            actividades,
            dashboardState.filtroTiempo
        );


    resultado =
        filtrarPorCliente(
            resultado,
            dashboardState.cliente
        );


    resultado =
        filtrarPorSite(
            resultado,
            dashboardState.site
        );


    resultado =
        filtrarPorProyecto(
            resultado,
            dashboardState.proyecto
        );


    return resultado;
};


// ======================================================
// OBTENER CLIENTES
// ======================================================

const obtenerClientes = (
    actividades
) => {

    return [
        ...new Set(
            actividades.map(
                getCliente
            )
        )
    ]
    .sort(
        (a, b) =>
            a.localeCompare(b)
    );
};


// ======================================================
// OBTENER SITES DEL CLIENTE
// ======================================================

const obtenerSites = (
    actividades,
    cliente
) => {

    if (
        !cliente ||
        cliente === "todos"
    ) {
        return [];
    }


    return [
        ...new Set(

            actividades
                .filter(
                    a =>
                        getCliente(a) ===
                        cliente
                )
                .map(
                    getSite
                )
                .filter(
                    site =>
                        site !== "Sin site"
                )
        )
    ]
    .sort(
        (a, b) =>
            a.localeCompare(b)
    );
};


// ======================================================
// OBTENER PROYECTOS DEL CLIENTE
// ======================================================

const obtenerProyectos = (
    actividades,
    cliente
) => {

    if (
        !cliente ||
        cliente === "todos"
    ) {
        return [];
    }


    return [
        ...new Set(

            actividades
                .filter(
                    a =>
                        getCliente(a) ===
                        cliente
                )
                .map(
                    getProyecto
                )
                .filter(
                    proyecto =>
                        proyecto
                )
        )
    ]
    .sort(
        (a, b) =>
            a.localeCompare(b)
    );
};


// ======================================================
// RENDER DASHBOARD
// ======================================================

const renderDashboard = (
    actividades = []
) => {

    // ------------------------------
    // FILTRADO
    // ------------------------------

    const filtradas =
        obtenerActividadesFiltradas(
            actividades
        );


    // ------------------------------
    // DATOS
    // ------------------------------

    const total =
        filtradas.length;


    const clientes =
        agruparPorCliente(
            filtradas
        )
        .slice(0, 6);


    const dias =
        agruparPorDia(
            filtradas
        );


    const estado =
        obtenerEstadoActividades(
            filtradas
        );


    const personalRanking =
        getPersonalParticipacion(
            filtradas
        );


    // ------------------------------
    // RANKING
    // ------------------------------

    const rankingHTML =
        personalRanking.length > 0

        ?

        personalRanking
            .map(
                (
                    [nombre, cantidad],
                    index
                ) => `

                    <tr>

                        <td>
                            ${index + 1}
                        </td>

                        <td>
                            ${nombre}
                        </td>

                        <td>
                            ${cantidad}
                        </td>

                    </tr>

                `
            )
            .join("")

        :

        `

            <tr>

                <td
                    colspan="3"
                    class="text-center py-4"
                >
                    Sin datos
                </td>

            </tr>

        `;


    const trabajadorTop =
        personalRanking[0]?.[0]
        ||
        "Sin datos";


    const participacionesTop =
        personalRanking[0]?.[1]
        ||
        0;


    // ------------------------------
    // OPCIONES
    // ------------------------------

    const clientesUnicos =
        obtenerClientes(
            actividades
        );


    const sitesDisponibles =
        obtenerSites(
            actividades,
            dashboardState.cliente
        );


    const proyectosDisponibles =
        obtenerProyectos(
            actividades,
            dashboardState.cliente
        );


    // ------------------------------
    // VALIDAR FILTROS DEPENDIENTES
    // ------------------------------

    if (
        !sitesDisponibles.includes(
            dashboardState.site
        )
    ) {

        if (
            dashboardState.site !==
            "todos"
        ) {

            dashboardState.site =
                "todos";
        }
    }


    if (
        !proyectosDisponibles.includes(
            dashboardState.proyecto
        )
    ) {

        if (
            dashboardState.proyecto !==
            "todos"
        ) {

            dashboardState.proyecto =
                "todos";
        }
    }


    // ==================================================
    // HTML
    // ==================================================

    return `

        <div class="container-fluid dashboard-container">

            <!-- ====================================== -->
            <!-- HEADER -->
            <!-- ====================================== -->

            <div class="dashboard-header">

                <div>

                    <h3 class="dashboard-title">
                        Dashboard Gerencial
                    </h3>

                    <p class="dashboard-subtitle">
                        Resumen y seguimiento de actividades
                    </p>

                </div>

            </div>


            <!-- ====================================== -->
            <!-- FILTROS -->
            <!-- ====================================== -->

            <div class="dashboard-filter-card">

                <div class="dashboard-filter-header">

                    <div>

                        <h6 class="mb-1 fw-bold">
                            Filtros
                        </h6>

                        <small class="text-muted">
                            Personaliza la información mostrada
                        </small>

                    </div>

                    <button
                        id="btnLimpiarFiltros"
                        type="button"
                        class="btn btn-outline-secondary btn-sm"
                    >
                        ↻ Limpiar filtros
                    </button>

                </div>


                <!-- ================================== -->
                <!-- FILA 1 -->
                <!-- ================================== -->

                <div class="dashboard-filter-row">

                    <!-- PERIODO -->

                    <div class="dashboard-filter-group">

                        <label
                            for="filtroTiempo"
                            class="dashboard-filter-label"
                        >
                            Periodo
                        </label>

                        <select
                            id="filtroTiempo"
                            class="form-select"
                        >

                            <option
                                value="semana"
                                ${
                                    dashboardState.filtroTiempo === "semana"
                                        ? "selected"
                                        : ""
                                }
                            >
                                Esta semana
                            </option>

                            <option
                                value="mes"
                                ${
                                    dashboardState.filtroTiempo === "mes"
                                        ? "selected"
                                        : ""
                                }
                            >
                                Este mes
                            </option>

                            <option
                                value="90dias"
                                ${
                                    dashboardState.filtroTiempo === "90dias"
                                        ? "selected"
                                        : ""
                                }
                            >
                                Últimos 90 días
                            </option>

                            <option
                                value="año"
                                ${
                                    dashboardState.filtroTiempo === "año"
                                        ? "selected"
                                        : ""
                                }
                            >
                                Este año
                            </option>

                            <option
                                value="personalizado"
                                ${
                                    dashboardState.filtroTiempo === "personalizado"
                                        ? "selected"
                                        : ""
                                }
                            >
                                Fecha personalizada
                            </option>

                            <option
                                value="todo"
                                ${
                                    dashboardState.filtroTiempo === "todo"
                                        ? "selected"
                                        : ""
                                }
                            >
                                Todo
                            </option>

                        </select>

                    </div>


                    <!-- CLIENTE -->

                    <div class="dashboard-filter-group">

                        <label
                            for="filtroCliente"
                            class="dashboard-filter-label"
                        >
                            Cliente
                        </label>

                        <select
                            id="filtroCliente"
                            class="form-select"
                        >

                            <option value="todos">
                                Todos los clientes
                            </option>

                            ${clientesUnicos
                                .map(
                                    cliente => `

                                        <option
                                            value="${cliente}"
                                            ${
                                                dashboardState.cliente === cliente
                                                    ? "selected"
                                                    : ""
                                            }
                                        >
                                            ${cliente}
                                        </option>

                                    `
                                )
                                .join("")
                            }

                        </select>

                    </div>

                </div>


                <!-- ================================== -->
                <!-- FILA 2: SITE / PROYECTO -->
                <!-- SOLO CUANDO HAY CLIENTE -->
                <!-- ================================== -->

                ${
                    dashboardState.cliente !==
                    "todos"

                    ?

                    `

                    <div class="dashboard-filter-row dependent-filters">

                        <!-- SITE -->

                        <div class="dashboard-filter-group">

                            <label
                                for="filtroSite"
                                class="dashboard-filter-label"
                            >
                                Site
                            </label>

                            <select
                                id="filtroSite"
                                class="form-select"
                            >

                                <option value="todos">
                                    Todos los sites
                                </option>

                                ${sitesDisponibles
                                    .map(
                                        site => `

                                            <option
                                                value="${site}"
                                                ${
                                                    dashboardState.site === site
                                                        ? "selected"
                                                        : ""
                                                }
                                            >
                                                ${site}
                                            </option>

                                        `
                                    )
                                    .join("")
                                }

                            </select>

                        </div>


                        <!-- PROYECTO -->

                        <div class="dashboard-filter-group">

                            <label
                                for="filtroProyecto"
                                class="dashboard-filter-label"
                            >
                                Proyecto
                            </label>

                            <select
                                id="filtroProyecto"
                                class="form-select"
                                ${
                                    proyectosDisponibles.length === 0
                                        ? "disabled"
                                        : ""
                                }
                            >

                                <option value="todos">

                                    ${
                                        proyectosDisponibles.length
                                            ? "Todos los proyectos"
                                            : "Sin proyectos registrados"
                                    }

                                </option>

                                ${proyectosDisponibles
                                    .map(
                                        proyecto => `

                                            <option
                                                value="${proyecto}"
                                                ${
                                                    dashboardState.proyecto === proyecto
                                                        ? "selected"
                                                        : ""
                                                }
                                            >
                                                ${proyecto}
                                            </option>

                                        `
                                    )
                                    .join("")
                                }

                            </select>

                        </div>

                    </div>

                    `

                    :

                    ""
                }


                <!-- ================================== -->
                <!-- FILA 3: FECHA PERSONALIZADA -->
                <!-- ================================== -->

                ${
                    dashboardState.filtroTiempo ===
                    "personalizado"

                    ?

                    `

                    <div class="dashboard-custom-date">

                        <div class="dashboard-custom-date-header">

                            <label class="dashboard-filter-label mb-0">
                                Fecha personalizada
                            </label>

                            <div class="date-type-buttons">

                                <label class="date-radio">

                                    <input
                                        type="radio"
                                        name="tipoFecha"
                                        value="exacta"
                                        ${
                                            dashboardState.tipoFecha === "exacta"
                                                ? "checked"
                                                : ""
                                        }
                                    >

                                    <span>
                                        Fecha exacta
                                    </span>

                                </label>


                                <label class="date-radio">

                                    <input
                                        type="radio"
                                        name="tipoFecha"
                                        value="rango"
                                        ${
                                            dashboardState.tipoFecha === "rango"
                                                ? "checked"
                                                : ""
                                        }
                                    >

                                    <span>
                                        Rango de fechas
                                    </span>

                                </label>

                            </div>

                        </div>


                        ${
                            dashboardState.tipoFecha ===
                            "exacta"

                            ?

                            `

                            <div class="custom-date-fields exact-date">

                                <div class="dashboard-filter-group">

                                    <label
                                        for="fechaExacta"
                                        class="dashboard-filter-label"
                                    >
                                        Fecha
                                    </label>

                                    <input
                                        type="date"
                                        id="fechaExacta"
                                        class="form-control"
                                        value="${dashboardState.fechaExacta}"
                                    >

                                </div>

                            </div>

                            `

                            :

                            `

                            <div class="custom-date-fields range-date">

                                <div class="dashboard-filter-group">

                                    <label
                                        for="fechaDesde"
                                        class="dashboard-filter-label"
                                    >
                                        Desde
                                    </label>

                                    <input
                                        type="date"
                                        id="fechaDesde"
                                        class="form-control"
                                        value="${dashboardState.fechaDesde}"
                                    >

                                </div>


                                <div class="dashboard-filter-group">

                                    <label
                                        for="fechaHasta"
                                        class="dashboard-filter-label"
                                    >
                                        Hasta
                                    </label>

                                    <input
                                        type="date"
                                        id="fechaHasta"
                                        class="form-control"
                                        value="${dashboardState.fechaHasta}"
                                    >

                                </div>

                            </div>

                            `
                        }

                    </div>

                    `

                    :

                    ""
                }

            </div>


            <!-- ====================================== -->
            <!-- KPI -->
            <!-- ====================================== -->

            <div class="row g-3 mb-4">

                <div class="col-md-3">

                    <div class="dashboard-kpi-card">

                        <span class="dashboard-kpi-label">
                            Total actividades
                        </span>

                        <strong class="dashboard-kpi-value">
                            ${total}
                        </strong>

                    </div>

                </div>


                <div class="col-md-3">

                    <div class="dashboard-kpi-card">

                        <span class="dashboard-kpi-label">
                            Clientes activos
                        </span>

                        <strong class="dashboard-kpi-value">
                            ${clientes.length}
                        </strong>

                    </div>

                </div>


                <div class="col-md-3">

                    <div class="dashboard-kpi-card">

                        <span class="dashboard-kpi-label">
                            Trabajadores
                        </span>

                        <strong class="dashboard-kpi-value">
                            ${personalRanking.length}
                        </strong>

                    </div>

                </div>


                <div class="col-md-3">

                    <div class="dashboard-kpi-card dashboard-kpi-highlight">

                        <span class="dashboard-kpi-label">
                            Más participaciones
                        </span>

                        <strong class="dashboard-kpi-person">
                            ${trabajadorTop}
                        </strong>

                        <small>
                            ${participacionesTop}
                            actividades
                        </small>

                    </div>

                </div>

            </div>


            <!-- ====================================== -->
            <!-- GRÁFICOS -->
            <!-- ====================================== -->

            <div class="row g-3">

                <div class="col-lg-4">

                    <div class="dashboard-chart-card">

                        <div class="dashboard-chart-header">

                            <h6>
                                Actividades por cliente
                            </h6>

                        </div>

                        <div class="dashboard-chart-container">

                            <canvas
                                id="chartClientes"
                            ></canvas>

                        </div>

                    </div>

                </div>


                <div class="col-lg-4">

                    <div class="dashboard-chart-card">

                        <div class="dashboard-chart-header">

                            <h6>
                                Actividades por día
                            </h6>

                        </div>

                        <div class="dashboard-chart-container">

                            <canvas
                                id="chartDias"
                            ></canvas>

                        </div>

                    </div>

                </div>


                <div class="col-lg-4">

                    <div class="dashboard-chart-card">

                        <div class="dashboard-chart-header">

                            <h6>
                                Estado de actividades
                            </h6>

                        </div>

                        <div class="dashboard-chart-container">

                            <canvas
                                id="chartEstado"
                            ></canvas>

                        </div>

                    </div>

                </div>

            </div>


            <!-- ====================================== -->
            <!-- RANKING -->
            <!-- ====================================== -->

            <div class="dashboard-ranking-card mt-4">

                <div class="dashboard-ranking-header">

                    <div>

                        <h6>
                            Ranking de participación del personal
                        </h6>

                        <small>
                            Número de actividades registradas
                        </small>

                    </div>

                </div>


                <div class="table-responsive">

                    <table class="table dashboard-ranking-table mb-0">

                        <thead>

                            <tr>

                                <th>
                                    #
                                </th>

                                <th>
                                    Trabajador
                                </th>

                                <th>
                                    Participaciones
                                </th>

                            </tr>

                        </thead>

                        <tbody>

                            ${rankingHTML}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>

    `;
};


// ======================================================
// CHARTS
// ======================================================

const initDashboardCharts = (
    actividades = []
) => {

    setTimeout(() => {

        const filtradas =
            obtenerActividadesFiltradas(
                actividades
            );


        const clientes =
            agruparPorCliente(
                filtradas
            )
            .slice(0, 6);


        const dias =
            agruparPorDia(
                filtradas
            );


        const estado =
            obtenerEstadoActividades(
                filtradas
            );


        // ------------------------------
        // DESTRUIR CHARTS ANTERIORES
        // ------------------------------

        if (
            chartClientesInstance
        ) {

            chartClientesInstance.destroy();
        }


        if (
            chartDiasInstance
        ) {

            chartDiasInstance.destroy();
        }


        if (
            chartEstadoInstance
        ) {

            chartEstadoInstance.destroy();
        }


        // ------------------------------
        // CLIENTES
        // ------------------------------

        const ctx1 =
            document.getElementById(
                "chartClientes"
            );


        if (ctx1) {

            chartClientesInstance =
                new Chart(
                    ctx1,
                    {

                        type: "bar",

                        data: {

                            labels:
                                clientes.map(
                                    c => c[0]
                                ),

                            datasets: [

                                {

                                    label:
                                        "Actividades",

                                    data:
                                        clientes.map(
                                            c => c[1]
                                        )

                                }

                            ]

                        },

                        options: {

                            responsive: true,

                            maintainAspectRatio:
                                false,

                            scales: {

                                y: {

                                    beginAtZero:
                                        true,

                                    ticks: {

                                        precision:
                                            0,

                                        stepSize:
                                            1
                                    }

                                }

                            },

                            plugins: {

                                legend: {

                                    display:
                                        false
                                }

                            }

                        }

                    }
                );
        }


        // ------------------------------
        // DÍAS
        // ------------------------------

        const ctx2 =
            document.getElementById(
                "chartDias"
            );


        if (ctx2) {

            chartDiasInstance =
                new Chart(
                    ctx2,
                    {

                        type: "line",

                        data: {

                            labels:
                                dias.map(
                                    d => d[0]
                                ),

                            datasets: [

                                {

                                    label:
                                        "Actividades",

                                    data:
                                        dias.map(
                                            d => d[1]
                                        ),

                                    tension:
                                        0.3,

                                    fill:
                                        false

                                }

                            ]

                        },

                        options: {

                            responsive: true,

                            maintainAspectRatio:
                                false,

                            scales: {

                                y: {

                                    beginAtZero:
                                        true,

                                    ticks: {

                                        precision:
                                            0,

                                        stepSize:
                                            1
                                    }

                                }

                            }

                        }

                    }
                );
        }


        // ------------------------------
        // ESTADO
        // ------------------------------

        const ctx3 =
            document.getElementById(
                "chartEstado"
            );


        if (ctx3) {

            chartEstadoInstance =
                new Chart(
                    ctx3,
                    {

                        type:
                            "doughnut",

                        data: {

                            labels: [

                                "Culminadas",

                                "En proceso"

                            ],

                            datasets: [

                                {

                                    data: [

                                        estado.culminadas,

                                        estado.proceso

                                    ]

                                }

                            ]

                        },

                        options: {

                            responsive:
                                true,

                            maintainAspectRatio:
                                false,

                            plugins: {

                                legend: {

                                    position:
                                        "bottom"
                                }

                            }

                        }

                    }
                );
        }

    }, 150);
};


// ======================================================
// RENDERIZAR NUEVAMENTE
// ======================================================

const refrescarDashboard = (
    actividades
) => {

    const container =
        document.getElementById(
            "viewContainer"
        );

    if (!container) return;


    container.innerHTML =
        renderDashboard(
            actividades
        );


    initDashboardEvents(
        actividades
    );


    initDashboardCharts(
        actividades
    );
};


// ======================================================
// LIMPIAR FILTROS
// ======================================================

const limpiarFiltros = (
    actividades
) => {

    dashboardState = {

        filtroTiempo:
            "mes",

        cliente:
            "todos",

        site:
            "todos",

        proyecto:
            "todos",

        tipoFecha:
            "rango",

        fechaExacta:
            "",

        fechaDesde:
            "",

        fechaHasta:
            ""

    };


    refrescarDashboard(
        actividades
    );
};


// ======================================================
// EVENTOS
// ======================================================

const initDashboardEvents = (
    actividades
) => {

    setTimeout(() => {

        const filtroTiempo =
            document.getElementById(
                "filtroTiempo"
            );


        const filtroCliente =
            document.getElementById(
                "filtroCliente"
            );


        const filtroSite =
            document.getElementById(
                "filtroSite"
            );


        const filtroProyecto =
            document.getElementById(
                "filtroProyecto"
            );


        const btnLimpiar =
            document.getElementById(
                "btnLimpiarFiltros"
            );


        const fechaExacta =
            document.getElementById(
                "fechaExacta"
            );


        const fechaDesde =
            document.getElementById(
                "fechaDesde"
            );


        const fechaHasta =
            document.getElementById(
                "fechaHasta"
            );


        // ==================================
        // PERIODO
        // ==================================

        if (filtroTiempo) {

            filtroTiempo.onchange =
                () => {

                    dashboardState.filtroTiempo =
                        filtroTiempo.value;


                    if (
                        filtroTiempo.value !==
                        "personalizado"
                    ) {

                        dashboardState.fechaExacta =
                            "";

                        dashboardState.fechaDesde =
                            "";

                        dashboardState.fechaHasta =
                            "";
                    }


                    refrescarDashboard(
                        actividades
                    );
                };
        }


        // ==================================
        // CLIENTE
        // ==================================

        if (filtroCliente) {

            filtroCliente.onchange =
                () => {

                    dashboardState.cliente =
                        filtroCliente.value;


                    dashboardState.site =
                        "todos";


                    dashboardState.proyecto =
                        "todos";


                    refrescarDashboard(
                        actividades
                    );
                };
        }


        // ==================================
        // SITE
        // ==================================

        if (filtroSite) {

            filtroSite.onchange =
                () => {

                    dashboardState.site =
                        filtroSite.value;


                    refrescarDashboard(
                        actividades
                    );
                };
        }


        // ==================================
        // PROYECTO
        // ==================================

        if (filtroProyecto) {

            filtroProyecto.onchange =
                () => {

                    dashboardState.proyecto =
                        filtroProyecto.value;


                    refrescarDashboard(
                        actividades
                    );
                };
        }


        // ==================================
        // LIMPIAR
        // ==================================

        if (btnLimpiar) {

            btnLimpiar.onclick =
                () => {

                    limpiarFiltros(
                        actividades
                    );
                };
        }


        // ==================================
        // FECHA EXACTA
        // ==================================

        if (fechaExacta) {

            fechaExacta.onchange =
                () => {

                    dashboardState.fechaExacta =
                        fechaExacta.value;


                    refrescarDashboard(
                        actividades
                    );
                };
        }


        // ==================================
        // DESDE
        // ==================================

        if (fechaDesde) {

            fechaDesde.onchange =
                () => {

                    dashboardState.fechaDesde =
                        fechaDesde.value;


                    refrescarDashboard(
                        actividades
                    );
                };
        }


        // ==================================
        // HASTA
        // ==================================

        if (fechaHasta) {

            fechaHasta.onchange =
                () => {

                    dashboardState.fechaHasta =
                        fechaHasta.value;


                    refrescarDashboard(
                        actividades
                    );
                };
        }


        // ==================================
        // TIPO DE FECHA
        // ==================================

        const radiosFecha =
            document.querySelectorAll(
                "input[name='tipoFecha']"
            );


        radiosFecha.forEach(
            radio => {

                radio.onchange =
                    () => {

                        dashboardState.tipoFecha =
                            radio.value;


                        refrescarDashboard(
                            actividades
                        );
                    };
            }
        );

    }, 100);
};


// ======================================================
// EXPORT
// ======================================================

export {

    renderDashboard,

    initDashboardCharts,

    initDashboardEvents

};