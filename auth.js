// auth.js - CON EVENT LISTENER INTEGRADO
console.log("🔧 auth.js se está cargando...");

// Cargar Firebase de forma tradicional (no módulos)
function cargarFirebase() {
    return new Promise((resolve, reject) => {
        if (window.firebase && window.firebase.auth) {
            console.log("✅ Firebase ya está cargado");
            inicializarFirebase();
            resolve();
            return;
        }

        console.log("🔄 Cargando Firebase...");

        const scriptApp = document.createElement('script');
        scriptApp.src = "https://www.gstatic.com/firebasejs/8.10.0/firebase-app.js";
        scriptApp.onload = () => {
            const scriptAuth = document.createElement('script');
            scriptAuth.src = "https://www.gstatic.com/firebasejs/8.10.0/firebase-auth.js";
            scriptAuth.onload = () => {
                const scriptFirestore = document.createElement('script');
                scriptFirestore.src = "https://www.gstatic.com/firebasejs/8.10.0/firebase-firestore.js";
                scriptFirestore.onload = () => {
                    console.log("✅ Firebase cargado correctamente");
                    inicializarFirebase();
                    resolve();
                };
                scriptFirestore.onerror = reject;
                document.head.appendChild(scriptFirestore);
            };
            scriptAuth.onerror = reject;
            document.head.appendChild(scriptAuth);
        };
        scriptApp.onerror = reject;
        document.head.appendChild(scriptApp);
    });
}

// Configuración de Firebase
const firebaseConfig = {
    apiKey: "AIzaSyBdsGCzZOqrQynhRXbLHCzI2C62gRf3vkE",
    authDomain: "diseca2-c73e5.firebaseapp.com",
    projectId: "diseca2-c73e5",
    storageBucket: "diseca2-c73e5.firebasestorage.app",
    messagingSenderId: "946619540344",
    appId: "1:946619540344:web:42c6321a4218b21a879e8d",
    measurementId: "G-C5P78ZS3CJ"
};

let auth, db;

// Inicializar Firebase
function inicializarFirebase() {
    try {
        firebase.initializeApp(firebaseConfig);
        auth = firebase.auth();
        db = firebase.firestore();
        console.log("✅ Firebase inicializado correctamente");
    } catch (error) {
        console.error("❌ Error inicializando Firebase:", error);
    }
}

// 🔑 INICIAR SESIÓN
window.iniciarSesion = async function(email, password) {
    try {
        if (!auth) await cargarFirebase();
        
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        console.log("✅ Sesión iniciada:", userCredential.user.email);
        return { success: true, user: userCredential.user };
    } catch (error) {
        console.error("❌ Error al iniciar sesión:", error);
        let mensajeError = "Error al iniciar sesión";
        
        if (error.code === 'auth/invalid-email') mensajeError = "Email inválido";
        else if (error.code === 'auth/user-not-found') mensajeError = "Usuario no encontrado";
        else if (error.code === 'auth/wrong-password') mensajeError = "Contraseña incorrecta";
        else if (error.code === 'auth/too-many-requests') mensajeError = "Demasiados intentos. Intenta más tarde";
        
        return { success: false, error: mensajeError };
    }
}

// 🔐 REGISTRAR USUARIO
window.registrarUsuario = async function(email, password, rol = "cliente") {
    try {
        if (!auth) await cargarFirebase();
        
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        await db.collection("usuarios").doc(user.uid).set({
            email: email,
            rol: rol,
            fechaRegistro: new Date()
        });
        
        console.log("✅ Usuario registrado con rol:", rol);
        return { success: true, user: user };
    } catch (error) {
        console.error("❌ Error al registrar:", error);
        let mensajeError = "Error al registrar usuario";
        
        if (error.code === 'auth/email-already-in-use') mensajeError = "El email ya está en uso";
        else if (error.code === 'auth/invalid-email') mensajeError = "Email inválido";
        else if (error.code === 'auth/weak-password') mensajeError = "La contraseña es muy débil";
        
        return { success: false, error: mensajeError };
    }
}

// 🚪 CERRAR SESIÓN
window.cerrarSesion = async function() {
    try {
        if (!auth) await cargarFirebase();
        await auth.signOut();
        console.log("✅ Sesión cerrada");
        window.location.href = "login.html";
    } catch (error) {
        console.error("❌ Error al cerrar sesión:", error);
    }
}

// 👤 DETECTAR ESTADO DE AUTENTICACIÓN
window.verificarAutenticacion = function() {
    if (!auth) return;
    
    auth.onAuthStateChanged(async (user) => {
        if (user) {
            const userDoc = await db.collection("usuarios").doc(user.uid).get();
            
            if (userDoc.exists) {
                const userData = userDoc.data();
                const rol = userData.rol;
                const paginaActual = window.location.pathname.split('/').pop();
                
                console.log("👤 Usuario autenticado:", user.email, "Rol:", rol);
                
                // Redirigir según el rol
                if (rol === "cliente" && paginaActual === "login.html") {
                    window.location.href = "cliente.html";
                } 
                else if (rol === "empleado" && paginaActual === "login.html") {
                    window.location.href = "empleado.html";
                }
                else if (rol === "admin" && paginaActual === "login.html") {
                    window.location.href = "admin.html";
                }
            }
        }
    });
}

// 📝 CONFIGURAR EVENT LISTENER DEL FORMULARIO DE LOGIN
function configurarLoginForm() {
    const loginForm = document.getElementById('loginForm');
    
    if (!loginForm) {
        console.log("❌ No se encontró el formulario de login");
        return;
    }
    
    console.log("✅ Formulario de login encontrado, configurando evento...");
    
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const submitBtn = this.querySelector('button[type="submit"]');
        
        console.log("🔄 Procesando login para:", email);
        
        // Mostrar loading
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm" role="status"></span> Iniciando sesión...';
        submitBtn.disabled = true;
        
        try {
            const resultado = await iniciarSesion(email, password);
            
            if (resultado.success) {
                console.log("✅ Login exitoso");
                const mensajeDiv = document.createElement('div');
                mensajeDiv.className = 'alert alert-success alert-dismissible fade show mt-3';
                mensajeDiv.innerHTML = `¡Éxito! Redirigiendo...`;
                loginForm.appendChild(mensajeDiv);
            } else {
                console.log("❌ Error en login:", resultado.error);
                const mensajeDiv = document.createElement('div');
                mensajeDiv.className = 'alert alert-danger alert-dismissible fade show mt-3';
                mensajeDiv.innerHTML = `Error: ${resultado.error}`;
                loginForm.appendChild(mensajeDiv);
                
                submitBtn.innerHTML = 'Iniciar Sesión';
                submitBtn.disabled = false;
            }
        } catch (error) {
            console.error("❌ Error inesperado:", error);
            const mensajeDiv = document.createElement('div');
            mensajeDiv.className = 'alert alert-danger alert-dismissible fade show mt-3';
            mensajeDiv.innerHTML = `Error inesperado: ${error.message}`;
            loginForm.appendChild(mensajeDiv);
            
            submitBtn.innerHTML = 'Iniciar Sesión';
            submitBtn.disabled = false;
        }
    });
    
    console.log("✅ Event listener del formulario configurado");
}

// Inicializar cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    console.log("🚀 DOM cargado - Inicializando auth...");
    
    cargarFirebase().then(() => {
        console.log("✅ Firebase listo");
        verificarAutenticacion();
        configurarLoginForm();
    }).catch(error => {
        console.error("❌ Error cargando Firebase:", error);
    });
});

// Verificar que las funciones estén disponibles
setTimeout(() => {
    console.log("🔍 VERIFICACIÓN FINAL:");
    console.log("📍 iniciarSesion disponible:", typeof window.iniciarSesion);
    console.log("📍 Formulario encontrado:", !!document.getElementById('loginForm'));
}, 1000);

console.log("✅ auth.js cargado completamente");