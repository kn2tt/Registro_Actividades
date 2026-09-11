const guardarCache = (
    key,
    data
) => {

    sessionStorage.setItem(
        key,
        JSON.stringify(data)
    );

};


const obtenerCache = (
    key
) => {

    const data =
        sessionStorage.getItem(
            key
        );

    return data
        ? JSON.parse(data)
        : null;

};


const eliminarCache = () => {

    sessionStorage.removeItem(
        "personal"
    );

    sessionStorage.removeItem(
        "clientes"
    );

    sessionStorage.removeItem(
        "tiposActividad"
    );

    sessionStorage.removeItem(
        "equipos"
    );

    sessionStorage.removeItem(
        "materiales"
    );

    sessionStorage.removeItem(
        "proyectos"
    );

    sessionStorage.removeItem(
        "sites"
    );

};


export {
    guardarCache,
    obtenerCache,
    eliminarCache
};