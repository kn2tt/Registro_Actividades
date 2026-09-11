import {db} from "../config/firebase.js";

import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const COLLECTION = "tipoActividad";

const obtenerTipoActividadModel = async () => {

    const snap =
        await getDocs(
            collection(db, COLLECTION)
        );

        return snap.docs.map(docu => ({
            id: docu.id,
            ...docu.data()
        }));
};

const crearTipoActividadModel = async (data) => {
    
    return await addDoc(
        collection(db, COLLECTION),
        data
    );
};

const actualizarTipoActividadModel = async (
    id,
    data
) => {

    await updateDoc(
        doc(db, COLLECTION, id),
        data
    );
};

const eliminarTipoActividadModel = async (id) => {

    await deleteDoc(
        doc(db, COLLECTION, id)
    );
};

export {

    obtenerTipoActividadModel,
    crearTipoActividadModel,
    actualizarTipoActividadModel,
    eliminarTipoActividadModel

}
