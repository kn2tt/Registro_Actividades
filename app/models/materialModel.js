import { db } from "../config/firebase.js";

import {
    collection,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const COLLECTION = "materiales";

/* ========================================= */
/* OBTENER MATERIALES */
/* ========================================= */

const obtenerMaterialesModel = async () => {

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
/* CREAR MATERIAL */
/* ========================================= */

const crearMaterialModel = async (data) => {

    return await addDoc(

        collection(db, COLLECTION),

        data

    );
};

/* ========================================= */
/* ACTUALIZAR MATERIAL */
/* ========================================= */

const actualizarMaterialModel = async (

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
/* ELIMINAR MATERIAL */
/* ========================================= */

const eliminarMaterialModel = async (id) => {

    await deleteDoc(

        doc(
            db,
            COLLECTION,
            id
        )

    );

};

export {

    obtenerMaterialesModel,

    crearMaterialModel,

    actualizarMaterialModel,

    eliminarMaterialModel

};