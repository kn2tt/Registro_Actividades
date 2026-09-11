export default async (req) => {

    if (req.method !== "POST") {

        return new Response(
            JSON.stringify({
                success: false,
                error: "Método no permitido"
            }),
            {
                status: 405,
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );
    }

    try {

        const body = await req.json();

        const destinatarios = body?.to;
        const asunto = body?.subject;
        const contenido = body?.html;

        // =========================
        // VALIDAR DESTINATARIOS
        // =========================

        if (
            !Array.isArray(destinatarios) ||
            destinatarios.length === 0
        ) {

            return new Response(
                JSON.stringify({
                    success: false,
                    error:
                        "Debe proporcionar al menos un destinatario"
                }),
                {
                    status: 400,
                    headers: {
                        "Content-Type": "application/json"
                    }
                }
            );
        }

        const correosLimpios =
            destinatarios
                .filter(
                    correo =>
                        typeof correo === "string"
                )
                .map(
                    correo =>
                        correo.trim().toLowerCase()
                )
                .filter(
                    correo =>
                        correo !== ""
                );

        const correosUnicos =
            [
                ...new Set(
                    correosLimpios
                )
            ];

        if (correosUnicos.length === 0) {

            return new Response(
                JSON.stringify({
                    success: false,
                    error:
                        "Debe existir al menos un destinatario válido"
                }),
                {
                    status: 400,
                    headers: {
                        "Content-Type":
                            "application/json"
                    }
                }
            );
        }

        // =========================
        // VALIDAR FORMATO DE CORREOS
        // =========================

        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        const correosInvalidos =
            correosUnicos.filter(
                correo =>
                    !emailRegex.test(correo)
            );

        if (correosInvalidos.length > 0) {

            return new Response(
                JSON.stringify({
                    success: false,
                    error:
                        "Uno o más destinatarios no tienen un formato de correo válido",
                    correosInvalidos
                }),
                {
                    status: 400,
                    headers: {
                        "Content-Type":
                            "application/json"
                    }
                }
            );
        }

        // =========================
        // VALIDAR ASUNTO
        // =========================

        if (
            typeof asunto !== "string" ||
            asunto.trim() === ""
        ) {

            return new Response(
                JSON.stringify({
                    success: false,
                    error:
                        "Debe proporcionar un asunto"
                }),
                {
                    status: 400,
                    headers: {
                        "Content-Type":
                            "application/json"
                    }
                }
            );
        }

        // =========================
        // VALIDAR CONTENIDO
        // =========================

        if (
            typeof contenido !== "string" ||
            contenido.trim() === ""
        ) {

            return new Response(
                JSON.stringify({
                    success: false,
                    error:
                        "Debe proporcionar el contenido del correo"
                }),
                {
                    status: 400,
                    headers: {
                        "Content-Type":
                            "application/json"
                    }
                }
            );
        }

        // =========================
        // OBTENER CREDENCIALES
        // =========================

        const apiKey =
            process.env.MAILJET_API_KEY;

        const secretKey =
            process.env.MAILJET_SECRET_KEY;

        const remitente =
            process.env.EMAIL_FROM_MAILJET;

        if (!apiKey || !secretKey) {

            console.error(
                "Faltan las credenciales de Mailjet"
            );

            return new Response(
                JSON.stringify({
                    success: false,
                    error:
                        "No se encontraron las credenciales de Mailjet"
                }),
                {
                    status: 500,
                    headers: {
                        "Content-Type":
                            "application/json"
                    }
                }
            );
        }

        if (!remitente) {

            console.error(
                "Falta EMAIL_FROM_MAILJET"
            );

            return new Response(
                JSON.stringify({
                    success: false,
                    error:
                        "No se encontró EMAIL_FROM_MAILJET"
                }),
                {
                    status: 500,
                    headers: {
                        "Content-Type":
                            "application/json"
                    }
                }
            );
        }

        // =========================
        // AUTENTICACIÓN MAILJET
        // =========================

        const credenciales =
            Buffer
                .from(
                    `${apiKey}:${secretKey}`
                )
                .toString("base64");

        // =========================
        // CONSTRUIR DESTINATARIOS
        // =========================

        const destinatariosMailjet =
            correosUnicos.map(
                correo => ({
                    Email: correo
                })
            );

        // =========================
        // ENVIAR CORREO
        // =========================

        const respuesta =
            await fetch(
                "https://api.mailjet.com/v3.1/send",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        "Authorization":
                            `Basic ${credenciales}`
                    },

                    body: JSON.stringify({

                        Messages: [

                            {
                                From: {
                                    Email:
                                        remitente,
                                    Name:
                                        "Registro de Actividades"
                                },

                                To:
                                    destinatariosMailjet,

                                Subject:
                                    asunto.trim(),

                                HTMLPart:
                                    contenido
                            }

                        ]

                    })
                }
            );

        const resultado =
            await respuesta.json();

        console.log(
            "Respuesta de Mailjet:",
            resultado
        );

        // =========================
        // ERROR DE MAILJET
        // =========================

        if (!respuesta.ok) {

            console.error(
                "Mailjet rechazó el envío:",
                resultado
            );

            return new Response(
                JSON.stringify({
                    success: false,
                    error:
                        "Mailjet rechazó el envío",
                    detalle:
                        resultado
                }),
                {
                    status:
                        respuesta.status,
                    headers: {
                        "Content-Type":
                            "application/json"
                    }
                }
            );
        }

        // =========================
        // RESPUESTA EXITOSA
        // =========================

        return new Response(
            JSON.stringify({
                success: true,
                message:
                    "Correo enviado correctamente mediante Mailjet",
                data:
                    resultado
            }),
            {
                status: 200,
                headers: {
                    "Content-Type":
                        "application/json"
                }
            }
        );

    } catch (error) {

        console.error(
            "Error interno al enviar el correo:",
            error
        );

        return new Response(
            JSON.stringify({
                success: false,
                error:
                    error.message
            }),
            {
                status: 500,
                headers: {
                    "Content-Type":
                        "application/json"
                }
            }
        );
    }
};