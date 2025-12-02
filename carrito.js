// Cargar Firebase usando script tradicional (no módulos)
function cargarFirebase() {
    return new Promise((resolve, reject) => {
        if (window.firebase) {
            resolve();
            return;
        }

        // Cargar Firebase App
        const scriptApp = document.createElement('script');
        scriptApp.src = "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js";
        scriptApp.onload = () => {
            // Cargar Firestore
            const scriptFirestore = document.createElement('script');
            scriptFirestore.src = "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js";
            scriptFirestore.onload = () => {
                console.log("✅ Firebase cargado correctamente");
                resolve();
            };
            scriptFirestore.onerror = reject;
            document.head.appendChild(scriptFirestore);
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

// Variables globales
let db;
let carrito = [];
let total = 0;

// Inicializar Firebase
async function inicializarFirebase() {
    try {
        await cargarFirebase();
        
        // Inicializar Firebase
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        
        console.log("✅ Firebase inicializado y conectado");
        return true;
    } catch (error) {
        console.error("❌ Error al inicializar Firebase:", error);
        return false;
    }
}

// Función para agregar productos al carrito
function agregarAlCarrito(nombre, precio, idCantidad) {
    const cantidadInput = document.getElementById(idCantidad);
    if (!cantidadInput) {
        console.error("No se encontró el input con id:", idCantidad);
        return;
    }
    
    const cantidad = parseInt(cantidadInput.value) || 1;
    const productoExistente = carrito.find(item => item.nombre === nombre);
    
    if (productoExistente) {
        productoExistente.cantidad += cantidad;
    } else {
        carrito.push({
            nombre: nombre,
            precio: parseFloat(precio),
            cantidad: cantidad
        });
    }
    
    actualizarCarrito();
    mostrarMensaje(`${nombre} agregado al carrito`);
}
// Actualizar visualización del carrito
function actualizarCarrito() {
    const carritoItems = document.getElementById('carritoItems');
    const carritoContador = document.getElementById('carritoContador');
    const carritoTotal = document.getElementById('carritoTotal');
    
    console.log("🔄 Actualizando carrito...", {
        carritoItems: !!carritoItems,
        carritoContador: !!carritoContador,
        carritoTotal: !!carritoTotal,
        productosEnCarrito: carrito.length
    });
    
    if (!carritoItems) {
        console.error("❌ No se encontró el elemento carritoItems");
        return;
    }
    
    carritoItems.innerHTML = '';
    total = 0;
    let totalItems = 0;
    
    if (carrito.length === 0) {
        carritoItems.innerHTML = '<p class="text-muted text-center">El carrito está vacío</p>';
        console.log("📦 Carrito vacío");
    } else {
        carrito.forEach((item, index) => {
            const subtotal = item.precio * item.cantidad;
            total += subtotal;
            totalItems += item.cantidad;
            
            carritoItems.innerHTML += `
                <div class="carrito-item d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                    <div>
                        <h6 class="mb-1">${item.nombre}</h6>
                        <small class="text-muted">S/ ${item.precio.toFixed(2)} x ${item.cantidad}</small>
                    </div>
                    <div class="d-flex align-items-center">
                        <span class="me-3 fw-bold">S/ ${subtotal.toFixed(2)}</span>
                        <button class="btn btn-sm btn-outline-danger" onclick="eliminarDelCarrito(${index})">×</button>
                    </div>
                </div>
            `;
        });
        console.log("🛍️ Carrito actualizado con", carrito.length, "productos");
    }
    
    if (carritoContador) {
        carritoContador.textContent = totalItems;
        console.log("🔢 Contador actualizado:", totalItems);
    } else {
        console.error("❌ No se encontró carritoContador");
    }
    
    if (carritoTotal) {
        carritoTotal.textContent = total.toFixed(2);
        console.log("💰 Total actualizado: S/", total.toFixed(2));
    } else {
        console.error("❌ No se encontró carritoTotal");
    }
}

// Eliminar producto del carrito
function eliminarDelCarrito(index) {
    if (index >= 0 && index < carrito.length) {
        const productoEliminado = carrito[index].nombre;
        carrito.splice(index, 1);
        actualizarCarrito();
        mostrarMensaje(`${productoEliminado} eliminado del carrito`);
    }
}

// Vaciar carrito
function vaciarCarrito() {
    carrito = [];
    actualizarCarrito();
    mostrarMensaje('Carrito vaciado');
}

// Procesar pago y guardar en Firestore
async function procesarPago() {
    if (carrito.length === 0) {
        mostrarMensaje('El carrito está vacío', 'error');
        return;
    }
    
    if (!db) {
        mostrarMensaje('Error: Firebase no está conectado', 'error');
        return;
    }
    
    try {
        const pedidoData = {
            productos: carrito,
            total: total,
            fecha: new Date().toLocaleString('es-PE'),
            estado: 'pendiente',
            timestamp: firebase.firestore.FieldValue.serverTimestamp()
        };
        
        console.log("🔄 Guardando pedido en Firestore...", pedidoData);
        
        const docRef = await db.collection("pedidos").add(pedidoData);
        
        console.log("✅ Pedido guardado con ID:", docRef.id);
        mostrarMensaje(`¡Pedido #${docRef.id.substring(0, 8)} realizado! Total: S/ ${total.toFixed(2)}`, 'success');
        
        // Vaciar y cerrar
        carrito = [];
        actualizarCarrito();
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('carritoModal'));
        if (modal) modal.hide();
        
    } catch (error) {
        console.error("❌ Error al guardar pedido:", error);
        mostrarMensaje('Error al procesar el pedido: ' + error.message, 'error');
    }
}

// Mostrar mensajes
function mostrarMensaje(mensaje, tipo = 'success') {
    // Eliminar mensajes anteriores
    const mensajesAnteriores = document.querySelectorAll('.alert-mensaje');
    mensajesAnteriores.forEach(msg => msg.remove());
    
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = `alert alert-${tipo === 'error' ? 'danger' : 'success'} alert-mensaje alert-dismissible fade show position-fixed`;
    mensajeDiv.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    mensajeDiv.innerHTML = `
        <strong>${tipo === 'error' ? 'Error:' : 'Éxito:'}</strong> ${mensaje}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(mensajeDiv);
    
    setTimeout(() => {
        if (mensajeDiv.parentNode) mensajeDiv.remove();
    }, 4000);
}

// Inicializar cuando la página cargue
document.addEventListener('DOMContentLoaded', async function() {
    console.log("🛒 Inicializando carrito...");
    
    // Inicializar Firebase
    const firebaseListo = await inicializarFirebase();
    if (!firebaseListo) {
        console.warn("⚠️ Firebase no se pudo inicializar, pero el carrito local funciona");
    }
    
    // Inicializar carrito
    actualizarCarrito();
    console.log("🛒 Carrito inicializado");
    
    // Hacer funciones globales
    window.agregarAlCarrito = agregarAlCarrito;
    window.eliminarDelCarrito = eliminarDelCarrito;
    window.vaciarCarrito = vaciarCarrito;
    window.procesarPago = procesarPago;
});
// Debug del modal del carrito - agregar al final del archivo
console.log("🔧 Agregando debug del modal...");

document.addEventListener('DOMContentLoaded', function() {
    // Forzar actualización cuando el modal se muestre
    const carritoModal = document.getElementById('carritoModal');
    if (carritoModal) {
        carritoModal.addEventListener('show.bs.modal', function() {
            console.log("🎯 Modal mostrándose - actualizando contenido");
            actualizarCarrito();
        });
    }
    
    // Debug cuando se hace clic en el enlace del carrito
    const carritoLink = document.querySelector('a[data-bs-target="#carritoModal"]');
    if (carritoLink) {
        carritoLink.addEventListener('click', function() {
            console.log("🔄 Clic en carrito - productos:", carrito.length);
        });
    }
});

// Función para abrir el modal manualmente (útil para testing)
window.abrirCarritoManual = function() {
    console.log("🔄 Abriendo carrito manualmente...");
    const modalElement = document.getElementById('carritoModal');
    if (modalElement) {
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
    } else {
        console.error("❌ No se encontró el modal del carrito");
    }
};

console.log("💡 Para probar: Ejecuta 'abrirCarritoManual()' en la consola");
// DIAGNÓSTICO COMPLETO DEL CARRITO
console.log("🔧 Iniciando diagnóstico del carrito...");

document.addEventListener('DOMContentLoaded', function() {
    console.log("🔍 Buscando enlaces del carrito...");
    
    // Buscar TODOS los posibles enlaces del carrito
    const carritoLinks = [
        ...document.querySelectorAll('a[data-bs-target="#carritoModal"]'),
        ...document.querySelectorAll('a[href*="carrito"]'),
        ...document.querySelectorAll('a.nav-link')
    ].filter(link => link.textContent.includes('Carrito'));
    
    console.log(`🎯 Encontrados ${carritoLinks.length} enlaces del carrito:`, carritoLinks);

    // Agregar evento de clic manualmente a cada enlace
    carritoLinks.forEach((link, index) => {
        // Limpiar eventos anteriores
        link.replaceWith(link.cloneNode(true));
        const newLink = document.querySelectorAll('a[data-bs-target="#carritoModal"]')[index] || link;
        
        newLink.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            console.log("🎯 CLIC DETECTADO EN CARRITO!");
            console.log("📦 Productos en carrito:", carrito);
            console.log("🔗 Elemento clickeado:", this);
            
            // Actualizar el carrito visualmente
            actualizarCarrito();
            
            // Abrir el modal manualmente
            setTimeout(() => {
                abrirCarritoManual();
            }, 50);
        });
        
        console.log(`✅ Evento agregado al enlace ${index + 1}`);
    });

    // Verificar que Bootstrap esté funcionando
    console.log("🚀 Bootstrap cargado:", typeof bootstrap !== 'undefined');
    console.log("📋 Modal function:", typeof bootstrap?.Modal);
});

// Función mejorada para abrir el carrito
window.abrirCarritoManual = function() {
    console.log("🔄 Ejecutando abrirCarritoManual()...");
    
    const modalElement = document.getElementById('carritoModal');
    console.log("🎪 Modal element encontrado:", !!modalElement);
    
    if (modalElement) {
        try {
            // Intentar con Bootstrap primero
            if (typeof bootstrap !== 'undefined' && bootstrap.Modal) {
                const modal = new bootstrap.Modal(modalElement);
                modal.show();
                console.log("✅ Modal abierto con Bootstrap");
            } else {
                // Fallback: mostrar directamente
                modalElement.style.display = 'block';
                modalElement.classList.add('show');
                console.log("✅ Modal abierto manualmente");
            }
            
            // Actualizar contenido
            actualizarCarrito();
            
        } catch (error) {
            console.error("❌ Error al abrir modal:", error);
        }
    } else {
        console.error("❌ No se encontró el modal #carritoModal");
    }
};
// =============================================
// FUNCIONES PARA AGREGAR PRODUCTOS DESDE CONSOLA
// =============================================

// Función para agregar productos a Firebase
window.agregarProductoFirebase = async function(nombre, precio, categoria = "frutos", descripcion = "", imagen = "default.jpg") {
    try {
        console.log("🍎 Intentando agregar producto...");
        
        if (!db) {
            console.error("❌ Firebase no está inicializado");
            return "error: firebase no conectado";
        }
        
        const productoData = {
            nombre: nombre,
            precio: parseFloat(precio),
            categoria: categoria,
            descripcion: descripcion,
            imagen: imagen,
            fechaCreacion: firebase.firestore.FieldValue.serverTimestamp(),
            activo: true
        };
        
        console.log("🔄 Agregando producto:", productoData);
        
        // AGREGAR A LA COLECCIÓN "productos"
        const docRef = await db.collection("productos").add(productoData);
        
        console.log("✅ ¡ÉXITO! Producto agregado con ID:", docRef.id);
        console.log("📦 Producto:", productoData.nombre, "- S/", productoData.precio);
        
        return docRef.id;
        
    } catch (error) {
        console.error("❌ Error al agregar producto:", error);
        return "error: " + error.message;
    }
};

// Función específica para Pera Disecada
window.agregarPera = function() {
    console.log("🍐 Agregando Pera Disecada...");
    return agregarProductoFirebase(
        "Pera Disecada", 
        14.75, 
        "frutos", 
        "Peras jugosas y dulces naturalmente disecadas", 
        "pera.jpg"
    );
};

console.log("💡 Consola activada! Usa: agregarPera() o agregarProductoFirebase('Nombre', precio)");