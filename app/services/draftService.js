const DRAFT_KEY = "actividadDraft";

const guardarBorrador = (data, usuario) => {
    localStorage.setItem(
        `borradorActividad_${usuario}`,
        JSON.stringify(data)
    );
};

const obtenerBorrador = (usuario) => {
    return JSON.parse(
        localStorage.getItem(`borradorActividad_${usuario}`)
    );
};

const eliminarBorrador = (usuario) => {
    localStorage.removeItem(`borradorActividad_${usuario}`);
};

export {
    guardarBorrador,
    obtenerBorrador,
    eliminarBorrador
};