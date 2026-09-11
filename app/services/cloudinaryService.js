const CLOUDINARY_CLOUD_NAME = "dtftamamc";
const CLOUDINARY_UPLOAD_PRESET = "h0dwfu9m";

// =========================================
// SUBIR IMAGEN (SEGURO)
// =========================================

const subirImagen = async (archivo) => {

    try {

        if (!archivo) {
            throw new Error("Archivo inválido");
        }

        const formData = new FormData();

        formData.append("file", archivo);
        formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

        const response = await fetch(
            `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        if (!data.secure_url) {
            throw new Error("Error al subir imagen a Cloudinary");
        }

        return {
            url: data.secure_url,
            public_id: data.public_id || null
        };

    } catch (error) {
        console.error("Error subirImagen:", error);
        throw error;
    }
};

// =========================================
// ELIMINAR IMAGEN CLOUDINARY
// =========================================

const eliminarImagenCloudinary = async (publicId) => {

    try {

        if (!publicId) return null;

        const response = await fetch(
            "http://localhost:3000/eliminar-imagen",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ public_id: publicId })
            }
        );

        return await response.json();

    } catch (error) {
        console.error("Error eliminarImagenCloudinary:", error);
        throw error;
    }
};

export {
    subirImagen,
    eliminarImagenCloudinary
};