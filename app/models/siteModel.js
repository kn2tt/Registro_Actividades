import { db } from "../config/firebase.js";

import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const COLLECTION = "sites";

const obtenerSitesModel = async () => {

    const snap =
        await getDocs(
            collection(db, COLLECTION)
        );

    return snap.docs.map(docu => ({
        id: docu.id,
        ...docu.data()
    }));
};

const crearSiteModel = async (data) => {

    return await addDoc(
        collection(db, COLLECTION),
        data
    );
};

const actualizarSiteModel = async (
    id,
    data
) => {

    await updateDoc(
        doc(db, COLLECTION, id),
        data
    );
};

const eliminarSiteModel = async (id) => {

    await deleteDoc(
        doc(db, COLLECTION, id)
    );
};

export {
    obtenerSitesModel,
    crearSiteModel,
    actualizarSiteModel,
    eliminarSiteModel
};