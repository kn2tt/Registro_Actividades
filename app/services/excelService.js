import ExcelJS from "https://cdn.jsdelivr.net/npm/exceljs@4.4.0/+esm";


// =========================================
// UTILIDADES
// =========================================

const safe = (valor) => {

    if (
        valor === null ||
        valor === undefined
    ) {
        return "";
    }

    return String(valor);

};


// =========================================
// FORMATEAR PERSONAL
// =========================================

const formatearPersonal = (actividad) => {

    const personal = [];


    // =====================================
    // PERSONAL SELECCIONADO
    // =====================================

    if (
        Array.isArray(
            actividad.personal?.seleccionados
        )
    ) {

        personal.push(
            ...actividad.personal.seleccionados
        );

    }

    else if (
        actividad.personal?.seleccionados
    ) {

        personal.push(
            actividad.personal.seleccionados
        );

    }


    // =====================================
    // PERSONAL OTRO
    // =====================================

    if (
        actividad.personal?.otro
    ) {

        personal.push(

            ...String(
                actividad.personal.otro
            )
            .split(",")

        );

    }


    // =====================================
    // RESULTADO
    // =====================================

    return personal

        .map(
            nombre =>
                String(nombre).trim()
        )

        .filter(Boolean)

        .join(" — ");

};


// =========================================
// FORMATEAR TIPOS DE ACTIVIDAD
// =========================================

const formatearActividades = (
    actividad
) => {

    const actividades = [];


    // =====================================
    // ACTIVIDADES SELECCIONADAS
    // =====================================

    if (
        Array.isArray(
            actividad.actividades
        )
    ) {

        actividades.push(
            ...actividad.actividades
        );

    }

    else if (
        actividad.actividades
    ) {

        actividades.push(

            ...String(
                actividad.actividades
            )
            .split(",")

        );

    }


    // =====================================
    // ACTIVIDAD OTRO
    // =====================================

    if (
        actividad.actividadOtro
    ) {

        actividades.push(

            ...String(
                actividad.actividadOtro
            )
            .split(",")

        );

    }


    // =====================================
    // RESULTADO
    // =====================================

    return actividades

        .map(
            item =>
                String(item).trim()
        )

        .filter(Boolean)

        .join(" — ");

};


// =========================================
// CLIENTE
// =========================================

const obtenerCliente = (
    actividad
) => {

    return safe(

        actividad.cliente?.otro

        ||

        actividad.cliente?.seleccionado

    );

};


// =========================================
// PROYECTO
// =========================================

const obtenerProyecto = (
    actividad
) => {

    return safe(

        actividad.proyecto?.otro

        ||

        actividad.proyecto?.seleccionado

    );

};


// =========================================
// SITE
// =========================================

const obtenerSite = (
    actividad
) => {

    if (
        !actividad.site
    ) {

        return "";

    }


    // =====================================
    // SITE COMO OBJETO
    // =====================================

    if (
        typeof actividad.site === "object"
    ) {

        return safe(

            actividad.site.nombre

            ||

            actividad.site.codigo

            ||

            actividad.site.direccion

        );

    }


    // =====================================
    // SITE COMO TEXTO
    // =====================================

    return safe(
        actividad.site
    );

};


// =========================================
// EVIDENCIAS
// =========================================

const obtenerEvidencias = (
    actividad
) => {

    if (
        !Array.isArray(
            actividad.evidencias
        )
    ) {

        return "";

    }


    return actividad.evidencias

        .map(
            evidencia => {

                if (
                    typeof evidencia === "string"
                ) {

                    return evidencia;

                }


                return evidencia?.url || "";

            }
        )

        .filter(Boolean)

        .join(", ");

};


// =========================================
// COLUMNAS
// =========================================

const COLUMNAS = [

    "Fecha",
    "Hora inicio",
    "Hora fin",
    "Registrado por",
    "Personal",
    "Cliente",
    "Proyecto",
    "Tipo de actividad",
    "Site",
    "Descripción",

    "Equipo",
    "P/N",
    "S/N",

    "Material",
    "Tipo material",
    "Medida",
    "Cantidad",

    "Estado",
    "Avance",
    "Pendientes",
    "Evidencias"

];


// =========================================
// CREAR FILA VACÍA
// =========================================

const crearFilaVacia = () => {

    const fila = {};


    COLUMNAS.forEach(
        columna => {

            fila[columna] = "";

        }
    );


    return fila;

};


// =========================================
// DATOS GENERALES
// =========================================

const obtenerDatosGenerales = (
    actividad
) => {

    return {

        "Fecha":
            safe(
                actividad.fecha
            ),


        "Hora inicio":
            safe(
                actividad.horaInicio
            ),


        "Hora fin":
            safe(
                actividad.horaFin
            ),


        "Registrado por":

            safe(

                actividad.registradoPor?.usuario

                ||

                actividad.usuario

            ),


        "Personal":

            formatearPersonal(
                actividad
            ),


        "Cliente":

            obtenerCliente(
                actividad
            ),


        "Proyecto":

            obtenerProyecto(
                actividad
            ),


        "Tipo de actividad":

            formatearActividades(
                actividad
            ),


        "Site":

            obtenerSite(
                actividad
            ),


        "Descripción":

            safe(
                actividad.descripcion
            ),


        "Estado":

            actividad.culminado === "si"

                ? "Culminado"

                : "En proceso",


        "Avance":

            safe(
                actividad.avance
            ),


        "Pendientes":

            safe(
                actividad.pendientes
            ),


        "Evidencias":

            obtenerEvidencias(
                actividad
            )

    };

};


// =========================================
// AGREGAR EQUIPO
// =========================================

const agregarEquipoAFila = (
    fila,
    equipo
) => {

    fila["Equipo"] =
        safe(
            equipo?.nombre
        );


    fila["P/N"] =
        safe(
            equipo?.partNumber
        );


    fila["S/N"] =
        safe(
            equipo?.serialNumber
        );

};


// =========================================
// AGREGAR MATERIAL
// =========================================

const agregarMaterialAFila = (
    fila,
    material
) => {

    // =====================================
    // MATERIAL COMO TEXTO
    // =====================================

    if (
        typeof material === "string"
    ) {

        fila["Material"] =
            safe(
                material
            );

        return;

    }


    // =====================================
    // MATERIAL COMO OBJETO
    // =====================================

    fila["Material"] =
        safe(
            material?.nombre
        );


    fila["Tipo material"] =
        safe(
            material?.tipo
        );


    fila["Medida"] =
        safe(
            material?.medida
        );


    fila["Cantidad"] =
        safe(
            material?.cantidad
        );

};


// =========================================
// GENERAR FILAS DE UNA ACTIVIDAD
// =========================================

const generarFilasActividad = (
    actividad
) => {

    const equipos =

        Array.isArray(
            actividad.equipos
        )

            ? actividad.equipos

            : [];


    const materiales =

        Array.isArray(
            actividad.materiales
        )

            ? actividad.materiales

            : [];


    const filas = [];


    // =====================================
    // MAYOR CANTIDAD
    // =====================================

    const cantidadFilas =

        Math.max(

            equipos.length,

            materiales.length,

            1

        );


    // =====================================
    // GENERAR FILAS
    // =====================================

    for (
        let i = 0;
        i < cantidadFilas;
        i++
    ) {

        const fila =
            crearFilaVacia();


        // =================================
        // PRIMERA FILA
        // =================================

        if (
            i === 0
        ) {

            Object.assign(

                fila,

                obtenerDatosGenerales(
                    actividad
                )

            );

        }


        // =================================
        // EQUIPO
        // =================================

        if (
            equipos[i]
        ) {

            agregarEquipoAFila(

                fila,

                equipos[i]

            );

        }


        // =================================
        // MATERIAL
        // =================================

        if (
            materiales[i]
        ) {

            agregarMaterialAFila(

                fila,

                materiales[i]

            );

        }


        // =================================
        // AGREGAR FILA
        // =================================

        filas.push(
            fila
        );

    }


    return filas;

};


// =========================================
// GENERAR DATOS
// =========================================

const generarDatosExcel = (
    actividades
) => {

    const data = [];


    actividades.forEach(
        actividad => {

            const filas =
                generarFilasActividad(
                    actividad
                );


            data.push(
                ...filas
            );

        }
    );


    return data;

};


// =========================================
// ESTILOS
// =========================================

const bordeDelgado = {

    style: "thin",

    color: {
        argb: "FFB7B7B7"
    }

};


const bordeGrueso = {

    style: "medium",

    color: {
        argb: "FF000000"
    }

};


const bordeInterior = {

    top: bordeDelgado,
    bottom: bordeDelgado,
    left: bordeDelgado,
    right: bordeDelgado

};


// =========================================
// CONFIGURAR CELDA
// =========================================

const configurarCelda = (
    celda
) => {

    celda.alignment = {

        vertical: "top",

        horizontal: "left",

        wrapText: true

    };

};


// =========================================
// APLICAR BORDES DE ACTIVIDADES
// =========================================

const configurarBordesActividades = (
    worksheet,
    actividades
) => {

    let filaActual = 2;


    actividades.forEach(
        actividad => {

            const equipos =

                Array.isArray(
                    actividad.equipos
                )

                    ? actividad.equipos

                    : [];


            const materiales =

                Array.isArray(
                    actividad.materiales
                )

                    ? actividad.materiales

                    : [];


            const cantidadFilas =

                Math.max(

                    equipos.length,

                    materiales.length,

                    1

                );


            const filaInicio =
                filaActual;


            const filaFin =
                filaActual +
                cantidadFilas -
                1;


            // =================================
            // RECORRER FILAS
            // =================================

            for (
                let fila =
                    filaInicio;

                fila <= filaFin;

                fila++
            ) {

                // =============================
                // RECORRER COLUMNAS
                // =============================

                for (
                    let columna = 1;

                    columna <= COLUMNAS.length;

                    columna++
                ) {

                    const celda =
                        worksheet.getCell(
                            fila,
                            columna
                        );


                    // =========================
                    // CONFIGURAR CELDA
                    // =========================

                    configurarCelda(
                        celda
                    );


                    // =========================
                    // BORDE INTERNO
                    // =========================

                    celda.border = {

                        top: {
                            style: "thin",
                            color: {
                                argb: "FFD9D9D9"
                            }
                        },

                        bottom: {
                            style: "thin",
                            color: {
                                argb: "FFD9D9D9"
                            }
                        },

                        left: {
                            style: "thin",
                            color: {
                                argb: "FFD9D9D9"
                            }
                        },

                        right: {
                            style: "thin",
                            color: {
                                argb: "FFD9D9D9"
                            }
                        }

                    };


                    // =========================
                    // BORDE SUPERIOR
                    // =========================

                    if (
                        fila === filaInicio
                    ) {

                        celda.border.top = {

                            style: "medium",

                            color: {
                                argb: "FF000000"
                            }

                        };

                    }


                    // =========================
                    // BORDE INFERIOR
                    // =========================

                    if (
                        fila === filaFin
                    ) {

                        celda.border.bottom = {

                            style: "medium",

                            color: {
                                argb: "FF000000"
                            }

                        };

                    }


                    // =========================
                    // BORDE IZQUIERDO
                    // =========================

                    if (
                        columna === 1
                    ) {

                        celda.border.left = {

                            style: "medium",

                            color: {
                                argb: "FF000000"
                            }

                        };

                    }


                    // =========================
                    // BORDE DERECHO
                    // =========================

                    if (
                        columna === COLUMNAS.length
                    ) {

                        celda.border.right = {

                            style: "medium",

                            color: {
                                argb: "FF000000"
                            }

                        };

                    }

                }

            }


            // =================================
            // SIGUIENTE ACTIVIDAD
            // =================================

            filaActual =
                filaFin + 1;

        }
    );

};


// =========================================
// ANCHOS
// =========================================

const configurarAnchos = (
    worksheet
) => {

    const anchos = [

        13, // Fecha
        13, // Hora inicio
        13, // Hora fin
        20, // Registrado por
        45, // Personal
        25, // Cliente
        30, // Proyecto
        45, // Tipo actividad
        25, // Site
        60, // Descripción

        30, // Equipo
        20, // P/N
        20, // S/N

        30, // Material
        20, // Tipo material
        18, // Medida
        12, // Cantidad

        16, // Estado
        45, // Avance
        45, // Pendientes
        70  // Evidencias

    ];


    anchos.forEach(
        (ancho, index) => {

            worksheet.getColumn(
                index + 1
            ).width = ancho;

        }
    );

};


// =========================================
// ESTILO DEL ENCABEZADO
// =========================================

const configurarEncabezado = (
    worksheet
) => {

    const fila =
        worksheet.getRow(1);


    fila.height = 28;


    fila.eachCell(
        celda => {

            celda.font = {

                bold: true,

                color: {
                    argb: "FFFFFFFF"
                },

                size: 11

            };


            celda.alignment = {

                vertical: "middle",

                horizontal: "center",

                wrapText: true

            };


            celda.fill = {

                type: "pattern",

                pattern: "solid",

                fgColor: {
                    argb: "FF212529"
                }

            };


            celda.border = {

                top: {

                    style: "medium",

                    color: {
                        argb: "FF000000"
                    }

                },

                bottom: {

                    style: "medium",

                    color: {
                        argb: "FF000000"
                    }

                },

                left: {

                    style: "thin",

                    color: {
                        argb: "FFFFFFFF"
                    }

                },

                right: {

                    style: "thin",

                    color: {
                        argb: "FFFFFFFF"
                    }

                }

            };

        }
    );

};


// =========================================
// ALTURA DE FILAS
// =========================================

const configurarAlturaFilas = (
    worksheet
) => {

    worksheet.eachRow(
        (fila, numero) => {

            if (
                numero === 1
            ) {

                fila.height = 28;

            }

            else {

                fila.height = 35;

            }

        }
    );

};


// =========================================
// EXPORTAR ACTIVIDADES
// =========================================

const exportarActividadesExcel = async (

    actividades = [],

    nombreArchivo = "actividades"

) => {

    // =====================================
    // VALIDAR
    // =====================================

    if (

        !Array.isArray(
            actividades
        )

        ||

        actividades.length === 0

    ) {

        alert(
            "No hay actividades para exportar"
        );

        return;

    }


    // =====================================
    // GENERAR DATOS
    // =====================================

    const data =
        generarDatosExcel(
            actividades
        );


    // =====================================
    // WORKBOOK
    // =====================================

    const workbook =
        new ExcelJS.Workbook();


    workbook.creator =
        "Sistema de Registro de Actividades";


    workbook.created =
        new Date();


    // =====================================
    // WORKSHEET
    // =====================================

    const worksheet =
        workbook.addWorksheet(
            "Actividades"
        );


    // =====================================
    // CABECERA
    // =====================================

    worksheet.addRow(
        COLUMNAS
    );


    // =====================================
    // DATOS
    // =====================================

    data.forEach(
        fila => {

            worksheet.addRow(

                COLUMNAS.map(
                    columna =>
                        fila[columna] ?? ""
                )

            );

        }
    );


    // =====================================
    // CONFIGURACIÓN
    // =====================================

    configurarAnchos(
        worksheet
    );


    configurarEncabezado(
        worksheet
    );


    configurarAlturaFilas(
        worksheet
    );


    configurarBordesActividades(
        worksheet,
        actividades
    );


    // =====================================
    // CONGELAR CABECERA
    // =====================================

    worksheet.views = [

        {
            state: "frozen",

            ySplit: 1

        }

    ];


    // =====================================
    // FILTRO
    // =====================================

    worksheet.autoFilter = {

        from: {
            row: 1,
            column: 1
        },

        to: {
            row: 1,
            column: COLUMNAS.length
        }

    };


    // =====================================
    // GENERAR ARCHIVO
    // =====================================

    const buffer =
        await workbook.xlsx.writeBuffer();


    // =====================================
    // DESCARGAR
    // =====================================

    const blob =
        new Blob(

            [
                buffer
            ],

            {
                type:
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            }

        );


    const url =
        URL.createObjectURL(
            blob
        );


    const enlace =
        document.createElement(
            "a"
        );


    enlace.href =
        url;


    enlace.download =
        `${nombreArchivo}.xlsx`;


    document.body.appendChild(
        enlace
    );


    enlace.click();


    document.body.removeChild(
        enlace
    );


    URL.revokeObjectURL(
        url
    );

};


// =========================================
// EXPORT
// =========================================

export {

    exportarActividadesExcel

};