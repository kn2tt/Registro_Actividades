import { db } from "../config/firebase.js";

import {
    collection,
    getDocs,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ===============================
// Ordenar alfabéticamente los nombres
// ===============================

const ordenarPorNombre = (datos) => {

    return datos.sort((a, b) =>
        a.nombre.localeCompare(
            b.nombre,
            "es",
            {
                sensitivity: "base"
            }
        )
    );
};

// ===============================
// OBTENER DATOS
// ===============================

const obtenerPersonal = async () => {

    const snap =
        await getDocs(
            collection(db, "personal")
        );

    return ordenarPorNombre(

        snap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }))
    );
};

const obtenerClientes = async () => {

    const snap =
        await getDocs(
            collection(db, "cliente")
        );

    return ordenarPorNombre(

        snap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }))
    );

};

const obtenerTiposActividad = async () => {
    const snap =
        await getDocs(
            collection(db, "tipoActividad")
        );

    return ordenarPorNombre(

        snap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }))
    );
};

const obtenerEquipos = async () => {
    const snap =
        await getDocs(
            collection(db, "equipos")
        );

    return ordenarPorNombre(

        snap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }))
    );
};

const obtenerMateriales = async () => {
    const snap =
        await getDocs(
            collection(db, "materiales")
        );

    return ordenarPorNombre(

        snap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }))
    );
};

const obtenerProyecto = async () => {
    const snap =
        await getDocs(
            collection(db, "proyecto")
        );

    return ordenarPorNombre(

        snap.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }))
    );
};

const obtenerSites = async () => {
    const snap =
        await getDocs(
            collection(db, "sites")
        );

    return ordenarPorNombre(
        snap.docs.map(docu => ({
            id: docu.id,
            ...docu.data()
        }))
    );
};

// ===============================
// GUARDAR ACTIVIDAD
// ===============================

const guardarActividad = async (actividad) => {
    try {
        const docRef = await addDoc(
            collection(db, "actividades"),
            {
                ...actividad,
                createdAt: serverTimestamp()
            }
        );

        return docRef.id;

    } catch (error) {
        console.error("ERROR FIRESTORE:", error);
        throw error;
    }
};


// ===============================
// EXPORTS
// ===============================

export {
    obtenerPersonal,
    obtenerClientes,
    obtenerTiposActividad,
    obtenerProyecto,
    obtenerEquipos,
    obtenerMateriales,
    obtenerSites,
    guardarActividad
};