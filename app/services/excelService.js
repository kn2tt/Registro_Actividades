import ExcelJS from "https://cdn.jsdelivr.net/npm/exceljs@4.4.0/+esm";

// =========================================
// UTILIDADES
// =========================================

const safe = (valor) => {
    if (valor === null || valor === undefined) {
        return "";
    }

    return String(valor);
};

const unirValores = (valores, separador = " | ") => {
    return valores
        .map(valor => safe(valor).trim())
        .filter(Boolean)
        .join(separador);
};

// =========================================
// FORMATEAR PERSONAL
// =========================================

const formatearPersonal = (actividad) => {
    const personal = [];

    if (Array.isArray(actividad.personal?.seleccionados)) {
        personal.push(...actividad.personal.seleccionados);
    } else if (actividad.personal?.seleccionados) {
        personal.push(actividad.personal.seleccionados);
    }

    if (actividad.personal?.otro) {
        personal.push(
            ...String(actividad.personal.otro).split(",")
        );
    }

    return personal
        .map(nombre => String(nombre).trim())
        .filter(Boolean)
        .join(" — ");
};

// =========================================
// FORMATEAR TIPOS DE ACTIVIDAD
// =========================================

const formatearActividades = (actividad) => {
    const actividades = [];

    if (Array.isArray(actividad.actividades)) {
        actividades.push(...actividad.actividades);
    } else if (actividad.actividades) {
        actividades.push(
            ...String(actividad.actividades).split(",")
        );
    }

    if (actividad.actividadOtro) {
        actividades.push(
            ...String(actividad.actividadOtro).split(",")
        );
    }

    return actividades
        .map(item => String(item).trim())
        .filter(Boolean)
        .join(" — ");
};

// =========================================
// CLIENTE
// =========================================

const obtenerCliente = (actividad) => {
    return safe(
        actividad.cliente?.otro ||
        actividad.cliente?.seleccionado
    );
};

// =========================================
// PROYECTO
// =========================================

const obtenerProyecto = (actividad) => {
    return safe(
        actividad.proyecto?.otro ||
        actividad.proyecto?.seleccionado
    );
};

// =========================================
// SITE
// =========================================

const obtenerSite = (actividad) => {
    if (!actividad.site) {
        return "";
    }

    if (typeof actividad.site === "object") {
        return safe(
            actividad.site.nombre ||
            actividad.site.codigo ||
            actividad.site.direccion
        );
    }

    return safe(actividad.site);
};

// =========================================
// EVIDENCIAS
// =========================================

const obtenerEvidencias = (actividad) => {
    if (!Array.isArray(actividad.evidencias)) {
        return "";
    }

    return actividad.evidencias
        .map(evidencia => {
            if (typeof evidencia === "string") {
                return evidencia;
            }

            return evidencia?.url || "";
        })
        .filter(Boolean)
        .join(", ");
};

// =========================================
// EQUIPOS
// =========================================

const formatearEquipos = (actividad) => {
    const equipos = Array.isArray(actividad.equipos)
        ? actividad.equipos
        : [];

    return equipos
        .map(equipo => {
            const nombre = safe(equipo?.nombre);
            const partNumber = safe(equipo?.partNumber);
            const serialNumber = safe(equipo?.serialNumber);

            const datosEquipo = [];

            if (nombre) {
                datosEquipo.push(nombre);
            }

            if (partNumber) {
                datosEquipo.push(`P/N: ${partNumber}`);
            }

            if (serialNumber) {
                datosEquipo.push(`S/N: ${serialNumber}`);
            }

            return datosEquipo.join(" | ");
        })
        .filter(Boolean)
        .join(" || ");
};

// =========================================
// MATERIALES
// =========================================

const obtenerMateriales = (actividad) => {
    return Array.isArray(actividad.materiales)
        ? actividad.materiales
        : [];
};

const formatearMateriales = (actividad) => {
    return obtenerMateriales(actividad)
        .map(material => {
            if (typeof material === "string") {
                return safe(material);
            }

            return safe(material?.nombre);
        })
        .filter(Boolean)
        .join(" | ");
};

const formatearTiposMaterial = (actividad) => {
    return obtenerMateriales(actividad)
        .map(material => {
            if (typeof material === "string") {
                return "";
            }

            return safe(material?.tipo);
        })
        .filter(Boolean)
        .join(" | ");
};

const formatearMedidas = (actividad) => {
    return obtenerMateriales(actividad)
        .map(material => {
            if (typeof material === "string") {
                return "";
            }

            return safe(material?.medida);
        })
        .filter(Boolean)
        .join(" | ");
};

const formatearCantidades = (actividad) => {
    return obtenerMateriales(actividad)
        .map(material => {
            if (typeof material === "string") {
                return "";
            }

            return safe(material?.cantidad);
        })
        .filter(Boolean)
        .join(" | ");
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
// DATOS GENERALES DE LA ACTIVIDAD
// =========================================

const obtenerDatosGenerales = (actividad) => {
    return {
        "Fecha": safe(actividad.fecha),

        "Hora inicio": safe(actividad.horaInicio),

        "Hora fin": safe(actividad.horaFin),

        "Registrado por": safe(
            actividad.registradoPor?.usuario ||
            actividad.usuario
        ),

        "Personal": formatearPersonal(actividad),

        "Cliente": obtenerCliente(actividad),

        "Proyecto": obtenerProyecto(actividad),

        "Tipo de actividad": formatearActividades(actividad),

        "Site": obtenerSite(actividad),

        "Descripción": safe(actividad.descripcion),

        "Equipo": formatearEquipos(actividad),

        "Material": formatearMateriales(actividad),

        "Tipo material": formatearTiposMaterial(actividad),

        "Medida": formatearMedidas(actividad),

        "Cantidad": formatearCantidades(actividad),

        "Estado": actividad.culminado === "si"
            ? "Culminado"
            : "En proceso",

        "Avance": safe(actividad.avance),

        "Pendientes": safe(actividad.pendientes),

        "Evidencias": obtenerEvidencias(actividad)
    };
};

// =========================================
// GENERAR UNA FILA POR ACTIVIDAD
// =========================================

const generarFilasActividad = (actividad) => {
    return [
        obtenerDatosGenerales(actividad)
    ];
};

// =========================================
// GENERAR DATOS DEL EXCEL
// =========================================

const generarDatosExcel = (actividades) => {
    return actividades.map(actividad => {
        return generarFilasActividad(actividad)[0];
    });
};

// =========================================
// CONFIGURAR CELDA
// =========================================

const configurarCelda = (celda) => {
    celda.alignment = {
        vertical: "top",
        horizontal: "left",
        wrapText: true
    };
};

// =========================================
// APLICAR BORDES
// =========================================

const configurarBordesActividades = (worksheet) => {
    for (
        let numeroFila = 2;
        numeroFila <= worksheet.rowCount;
        numeroFila++
    ) {
        const fila = worksheet.getRow(numeroFila);

        fila.eachCell({
            includeEmpty: true
        }, (celda) => {
            configurarCelda(celda);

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

            if (numeroFila === 2) {
                celda.border.top = {
                    style: "medium",
                    color: {
                        argb: "FF000000"
                    }
                };
            }

            if (numeroFila === worksheet.rowCount) {
                celda.border.bottom = {
                    style: "medium",
                    color: {
                        argb: "FF000000"
                    }
                };
            }

            if (celda.col === 1) {
                celda.border.left = {
                    style: "medium",
                    color: {
                        argb: "FF000000"
                    }
                };
            }

            if (celda.col === COLUMNAS.length) {
                celda.border.right = {
                    style: "medium",
                    color: {
                        argb: "FF000000"
                    }
                };
            }
        });
    }
};

// =========================================
// ANCHOS DE COLUMNAS
// =========================================

const configurarAnchos = (worksheet) => {
    const anchos = [
        13, // Fecha
        13, // Hora inicio
        13, // Hora fin
        20, // Registrado por
        45, // Personal
        25, // Cliente
        30, // Proyecto
        45, // Tipo de actividad
        25, // Site
        60, // Descripción
        70, // Equipo con P/N y S/N
        45, // Material
        35, // Tipo material
        25, // Medida
        25, // Cantidad
        16, // Estado
        45, // Avance
        45, // Pendientes
        70  // Evidencias
    ];

    anchos.forEach((ancho, index) => {
        worksheet.getColumn(index + 1).width = ancho;
    });
};

// =========================================
// ESTILO DEL ENCABEZADO
// =========================================

const configurarEncabezado = (worksheet) => {
    const fila = worksheet.getRow(1);

    fila.height = 28;

    fila.eachCell(celda => {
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
    });
};

// =========================================
// ALTURA DE FILAS
// =========================================

const configurarAlturaFilas = (worksheet) => {
    worksheet.eachRow((fila, numero) => {
        fila.height = numero === 1 ? 28 : 45;
    });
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
        !Array.isArray(actividades) ||
        actividades.length === 0
    ) {
        alert("No hay actividades para exportar");
        return;
    }

    // =====================================
    // GENERAR DATOS
    // =====================================

    const data = generarDatosExcel(actividades);

    // =====================================
    // CREAR WORKBOOK
    // =====================================

    const workbook = new ExcelJS.Workbook();

    workbook.creator = "Sistema de Registro de Actividades";
    workbook.created = new Date();

    // =====================================
    // CREAR WORKSHEET
    // =====================================

    const worksheet = workbook.addWorksheet("Actividades");

    // =====================================
    // AGREGAR ENCABEZADO
    // =====================================

    worksheet.addRow(COLUMNAS);

    // =====================================
    // AGREGAR DATOS
    // =====================================

    data.forEach(fila => {
        worksheet.addRow(
            COLUMNAS.map(columna => fila[columna] ?? "")
        );
    });

    // =====================================
    // CONFIGURACIÓN
    // =====================================

    configurarAnchos(worksheet);

    configurarEncabezado(worksheet);

    configurarAlturaFilas(worksheet);

    configurarBordesActividades(worksheet);

    // =====================================
    // CONGELAR ENCABEZADO
    // =====================================

    worksheet.views = [
        {
            state: "frozen",
            ySplit: 1
        }
    ];

    // =====================================
    // ACTIVAR FILTROS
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

    const buffer = await workbook.xlsx.writeBuffer();

    // =====================================
    // CREAR ARCHIVO DESCARGABLE
    // =====================================

    const blob = new Blob(
        [buffer],
        {
            type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        }
    );

    const url = URL.createObjectURL(blob);

    const enlace = document.createElement("a");

    enlace.href = url;
    enlace.download = `${nombreArchivo}.xlsx`;

    document.body.appendChild(enlace);

    enlace.click();

    document.body.removeChild(enlace);

    URL.revokeObjectURL(url);
};

// =========================================
// EXPORT
// =========================================

export {
    exportarActividadesExcel
};