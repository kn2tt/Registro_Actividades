// =========================================
// VALIDAR FORMULARIO
// =========================================

const validarFormulario = ({
    archivosEvidencia
}) => {

    // =========================
    // FECHA
    // =========================

    const fecha =
        document.getElementById("fechaActividad").value;

    if (!fecha)
        return "Debe seleccionar la fecha de la actividad";


    // =========================
    // HORA INICIO
    // =========================

    const horaInicioHora =
        document.getElementById("horaInicioHora").value;

    const horaInicioMinuto =
        document.getElementById("horaInicioMinuto").value;

    if (!horaInicioHora || !horaInicioMinuto)
        return "Debe seleccionar la hora de inicio";


    // =========================
    // HORA FIN
    // =========================

    const horaFinHora =
        document.getElementById("horaFinHora").value;

    const horaFinMinuto =
        document.getElementById("horaFinMinuto").value;

    if (!horaFinHora || !horaFinMinuto)
        return "Debe seleccionar la hora de fin";


    // =========================
    // PERSONAL
    // =========================

    const personalSeleccionado =
        window.personalSeleccionado || [];

    if (personalSeleccionado.length === 0) {

        return "Debe seleccionar al menos un personal";

    }


    // =========================
    // CLIENTE
    // =========================

    const clienteSelect =
        document.getElementById("clienteSelect");

    if (!clienteSelect || !clienteSelect.value) {

        return "Debe seleccionar un cliente";

    }

    // =========================
    // PROYECTO
    // =========================

    const proyectoContainer =
        document.getElementById("proyectoContainer");

    const nombreProyectoSelect =
        document.getElementById("nombreProyecto");

    // Si el contenedor está visible,
    // significa que el cliente tiene proyectos.
    if (
        proyectoContainer &&
        !proyectoContainer.classList.contains("d-none")
    ) {

        if (
            !nombreProyectoSelect ||
            !nombreProyectoSelect.value
        ) {

            return "Debe seleccionar un proyecto";

        }

    }


    // =========================
    // ACTIVIDAD
    // =========================

    const actividadesSeleccionadas =
        window.actividadesSeleccionadas || [];

    if (actividadesSeleccionadas.length === 0) {

        return "Debe seleccionar al menos un tipo de actividad";

    }


    // =========================
    // SITE
    // =========================

    const site = document.getElementById("site").value;

    if (!site) {
        return "Debe seleccionar un site";
    }


    // =========================
    // DESCRIPCIÓN
    // =========================

    const descripcion =
        document.getElementById("descripcion")
            .value
            .trim();

    if (!descripcion)
        return "Debe ingresar la descripción";

    // =========================
    // CULMINADO
    // =========================

    const culminado =
        document.querySelector(
            "input[name='culminado']:checked"
        );

    if (!culminado)
        return "Debe indicar si se culminó la actividad";


    // =========================
    // AVANCE / PENDIENTES
    // SOLO SI NO CULMINÓ
    // =========================

    if (culminado.value === "no") {

        const avance =
            document.getElementById("avance")
                .value
                .trim();

        const pendientes =
            document.getElementById("pendientes")
                .value
                .trim();

        if (!avance)
            return "Debe detallar el avance";

        if (!pendientes)
            return "Debe detallar los pendientes";
    }


    // =========================
    // EVIDENCIAS
    // =========================

    if (
        !archivosEvidencia ||
        archivosEvidencia.length === 0
    ) {
        return "Debe subir al menos una evidencia fotográfica";
    }


    // =========================
    // VALIDACIÓN DE IMÁGENES
    // =========================

    for (const archivo of archivosEvidencia) {

        if (!archivo.type.startsWith("image/")) {

            return `El archivo ${archivo.name} no es una imagen válida`;
        }
    }


    return null;
};


// =========================================
// CREAR OBJETO ACTIVIDAD
// =========================================

const crearActividad = ({
    personalOtroInput,
    actividadOtroInput,
    nombreProyecto,
    evidenciasURLs = [],
    evidenciasCloudinary = [],
    equiposAgregados = [],
    materialesAgregados = []
}) => {

    // =========================
    // PERSONAL (FIX REAL)
    // =========================
    const personalSeleccionado = window.personalSeleccionado || [];

    const personalOtroValor =
        personalOtroInput?.value?.trim() || null;

    // =========================
    // CLIENTE
    // =========================

    const clienteSelect =
        document.getElementById("clienteSelect");

    const cliente = {

        seleccionado:
            clienteSelect?.value || null

    };

    // =========================
    // PROYECTO
    // =========================

    const proyectoSeleccionado =
        nombreProyecto?.value?.trim() || null;

    const proyecto = {

        seleccionado:
            proyectoSeleccionado

    };

    // =========================
    // HORAS
    // =========================
    const horaInicio =
        `${document.getElementById("horaInicioHora")?.value || ""}:` +
        `${document.getElementById("horaInicioMinuto")?.value || ""} ` +
        `${document.getElementById("horaInicioPeriodo")?.value || ""}`;

    const horaFin =
        `${document.getElementById("horaFinHora")?.value || ""}:` +
        `${document.getElementById("horaFinMinuto")?.value || ""} ` +
        `${document.getElementById("horaFinPeriodo")?.value || ""}`;

    // =========================
    // ACTIVIDADES
    // =========================

    const actividades =
        window.actividadesSeleccionadas || [];

    // =========================
    // OBJETO FINAL
    // =========================
    return {

        fecha: document.getElementById("fechaActividad")?.value || null,

        horaInicio,
        horaFin,

        personal: {
            seleccionados: personalSeleccionado,
            otro: personalOtroValor
        },

        cliente,

        proyecto,

        actividades,

        actividadOtro: actividadOtroInput?.value?.trim() || null,

        site: document.getElementById("site")?.value || null,

        descripcion: document.getElementById("descripcion")?.value || null,

        equipos: Array.isArray(equiposAgregados) ? equiposAgregados : [],
        materiales: Array.isArray(materialesAgregados) ? materialesAgregados : [],

        culminado:
            document.querySelector("input[name='culminado']:checked")?.value || null,

        avance: document.getElementById("avance")?.value?.trim() || null,
        pendientes: document.getElementById("pendientes")?.value?.trim() || null,

        evidencias: Array.isArray(evidenciasURLs) ? evidenciasURLs : [],

        evidenciasCloudinary: (evidenciasCloudinary || []).map(e => ({
            url: e?.url || null,
            public_id: e?.public_id || null
        })),

        createdAt: new Date()
    };
};


// =========================================
// EXPORTS
// =========================================

export {
    validarFormulario,
    crearActividad
};