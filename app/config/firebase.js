import { initializeApp }
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import { getFirestore }
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import { getAuth }
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {

    apiKey: "AIzaSyD8UkkuIEPkJyKMDKrS5YVQgppZyJ5w_Jk",

    authDomain: "registro-actividades-d913e.firebaseapp.com",

    projectId: "registro-actividades-d913e",

    storageBucket: "registro-actividades-d913e.appspot.com",

    messagingSenderId: "991432685730",

    appId: "1:991432685730:web:ee1127647de786301cfffb",

    measurementId: "G-Z4ZBFHJHB3"

};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const auth = getAuth(app);

export { db, auth };