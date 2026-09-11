import JSZip from "https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm";

/* ============================= */
/* GENERAR ZIP */
/* ============================= */

export const generarZip = async (urls = [], nombre = "evidencias") => {

    if (!Array.isArray(urls) || urls.length === 0) return;

    const zip = new JSZip();
    const folder = zip.folder(nombre);

    for (let i = 0; i < urls.length; i++) {

        try {
            const res = await fetch(urls[i]);
            const blob = await res.blob();

            const ext = urls[i]
                .split(".")
                .pop()
                .split("?")[0] || "jpg";

            folder.file(`imagen_${i + 1}.${ext}`, blob);

        } catch (error) {
            console.error("ZIP error:", error);
        }
    }

    const content = await zip.generateAsync({ type: "blob" });

    downloadBlob(content, `${nombre}.zip`);
};

/* ============================= */
/* DOWNLOAD NATIVO (SIN LIBRERÍAS) */
/* ============================= */

function downloadBlob(blob, filename) {

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;

    document.body.appendChild(a);
    a.click();

    a.remove();

    URL.revokeObjectURL(url);
}