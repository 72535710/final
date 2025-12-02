import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";

const firebaseConfig = {
    apiKey: "AIzaSyBdsGCzZOqrQynhRXbLHCzI2C62gRf3vkE",
    authDomain: "diseca2-c73e5.firebaseapp.com",
    projectId: "diseca2-c73e5",
    storageBucket: "diseca2-c73e5.firebasestorage.app",
    messagingSenderId: "946619540344",
    appId: "1:946619540344:web:42c6321a4218b21a879e8d",
    measurementId: "G-C5P78ZS3CJ"
};

const app = initializeApp(firebaseConfig);
console.log("Firebase conectado:", app);
import { 
    getAuth, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { 
    getFirestore, 
    doc, 
    setDoc, 
    getDoc 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const auth = getAuth();
export const db = getFirestore();
import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

async function registrarUsuario(email, password, rol) {
    const userCred = await createUserWithEmailAndPassword(auth, email, password);
    const uid = userCred.user.uid;

    // Guardamos rol en Firestore
    await setDoc(doc(db, "users", uid), {
        rol: rol
    });

    alert("Usuario registrado con rol: " + rol);
}
async function obtenerRol() {
    onAuthStateChanged(auth, async (user) => {
        if (!user) return;

        const uid = user.uid;
        const ref = doc(db, "users", uid);
        const snap = await getDoc(ref);

        if (snap.exists()) {
            const rol = snap.data().rol;
            console.log("ROL:", rol);

            // Redirigir según el rol
            if (rol === "cliente") window.location.href = "cliente.html";
            if (rol === "empleado") window.location.href = "empleado.html";
            if (rol === "admin") window.location.href = "admin.html";
        }
    });
}

obtenerRol();
