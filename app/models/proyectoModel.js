import { db } from "../config/firebase.js";

import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const obtenerProyectosModel = async () => {

    const snap =
        await getDocs(
            collection(db, "proyecto")
        );

    return snap.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
    }));
};

const crearProyectoModel = async (data) => {

    return await addDoc(
        collection(db, "proyecto"),
        data
    );
};

const actualizarProyectoModel = async (id, data) => {

    await updateDoc(
        doc(db, "proyecto", id),
        data
    );
};

const eliminarProyectoModel = async (id) => {

    await deleteDoc(
        doc(db, "proyecto", id)
    );
};

export {
    obtenerProyectosModel,
    crearProyectoModel,
    actualizarProyectoModel,
    eliminarProyectoModel
};