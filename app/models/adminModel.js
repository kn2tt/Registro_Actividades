const formatearActividad = (doc) => {
    return {
        id: doc.id,
        ...doc.data()
    };
};

export {
    formatearActividad
};