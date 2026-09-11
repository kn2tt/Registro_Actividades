import { db } from "../config/firebase.js";

import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const COLLECTION = "equipos";

/* ========================================= */
/* OBTENER EQUIPOS */
/* ========================================= */

const obtenerEquiposModel = async () => {

    const snap =
        await getDocs(
            collection(db, COLLECTION)
        );

    return snap.docs.map(docu => ({

        id: docu.id,

        ...docu.data()

    }));

};

/* ========================================= */
/* CREAR EQUIPO */
/* ========================================= */

const crearEquipoModel = async (data) => {

    return await addDoc(

        collection(db, COLLECTION),

        data

    );
};

/* ========================================= */
/* ACTUALIZAR EQUIPO */
/* ========================================= */

const actualizarEquipoModel = async (

    id,

    data

) => {

    await updateDoc(

        doc(
            db,
            COLLECTION,
            id
        ),

        data

    );
};

/* ========================================= */
/* ELIMINAR EQUIPO */
/* ========================================= */

const eliminarEquipoModel = async (id) => {

    await deleteDoc(

        doc(
            db,
            COLLECTION,
            id
        )

    );
};

export {

    obtenerEquiposModel,
    crearEquipoModel,
    actualizarEquipoModel,
    eliminarEquipoModel

};