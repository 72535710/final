import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    getDocs,
    updateDoc,
    doc,
    query,
    orderBy,
    where 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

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
const db = getFirestore(app);
const auth = getAuth(app);

let todosLosPedidos = [];

// Cargar todos los pedidos
async function cargarPedidos() {
    try {
        const user = auth.currentUser;
        if (user) {
            document.getElementById('empleadoEmail').textContent = user.email;
        }

        const q = query(collection(db, "pedidos"), orderBy("timestamp", "desc"));
        const querySnapshot = await getDocs(q);
        
        todosLosPedidos = [];
        querySnapshot.forEach((doc) => {
            todosLosPedidos.push({ id: doc.id, ...doc.data() });
        });

        mostrarPedidos(todosLosPedidos);

    } catch (error) {
        console.error("Error cargando pedidos:", error);
        document.getElementById('listaPedidosEmpleado').innerHTML = '<div class="alert alert-danger">Error cargando pedidos</div>';
    }
}

// Mostrar pedidos en la tabla
function mostrarPedidos(pedidos) {
    const container = document.getElementById('listaPedidosEmpleado');
    
    if (pedidos.length === 0) {
        container.innerHTML = '<div class="text-center py-4 text-muted">No hay pedidos para mostrar</div>';
        document.getElementById('contadorPedidos').textContent = '0 pedidos';
        return;
    }

    document.getElementById('contadorPedidos').textContent = `${pedidos.length} pedidos`;

    let html = '<div class="table-responsive"><table class="table table-striped"><thead><tr><th>ID</th><th>Fecha</th><th>Productos</th><th>Total</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>';
    
    pedidos.forEach((pedido) => {
        const productosCount = pedido.productos ? pedido.productos.length : 0;
        
        html += `
            <tr>
                <td>${pedido.id.substring(0, 8)}...</td>
                <td>${pedido.fecha || 'N/A'}</td>
                <td>${productosCount} productos</td>
                <td>S/ ${(pedido.total || 0).toFixed(2)}</td>
                <td>
                    <span class="badge ${getBadgeColor(pedido.estado)}">
                        ${pedido.estado || 'pendiente'}
                    </span>
                </td>
                <td>
                    <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-primary" onclick="verDetallePedido('${pedido.id}')">
                            👁️ Ver
                        </button>
                        <button class="btn btn-outline-success" onclick="actualizarEstado('${pedido.id}', 'procesando')">
                            ⚡ Procesar
                        </button>
                        <button class="btn btn-outline-info" onclick="actualizarEstado('${pedido.id}', 'completado')">
                            ✅ Completar
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

// Color del badge según estado
function getBadgeColor(estado) {
    switch(estado) {
        case 'pendiente': return 'bg-warning';
        case 'procesando': return 'bg-info';
        case 'completado': return 'bg-success';
        default: return 'bg-secondary';
    }
}

// Filtrar pedidos por estado
window.filtrarPedidos = function() {
    const filtro = document.getElementById('filtroEstado').value;
    
    if (filtro === 'todos') {
        mostrarPedidos(todosLosPedidos);
    } else {
        const pedidosFiltrados = todosLosPedidos.filter(pedido => 
            pedido.estado === filtro
        );
        mostrarPedidos(pedidosFiltrados);
    }
};

// Actualizar estado del pedido
window.actualizarEstado = async function(pedidoId, nuevoEstado) {
    try {
        const pedidoRef = doc(db, "pedidos", pedidoId);
        await updateDoc(pedidoRef, {
            estado: nuevoEstado,
            fechaActualizacion: new Date().toISOString()
        });
        
        alert(`✅ Pedido actualizado a: ${nuevoEstado}`);
        cargarPedidos(); // Recargar lista
        
    } catch (error) {
        console.error("Error actualizando pedido:", error);
        alert("❌ Error al actualizar el pedido");
    }
};

// Ver detalle del pedido
window.verDetallePedido = async function(pedidoId) {
    try {
        const pedido = todosLosPedidos.find(p => p.id === pedidoId);
        if (pedido) {
            let detalle = `📦 Pedido: ${pedidoId}\n\n`;
            detalle += `📅 Fecha: ${pedido.fecha || 'N/A'}\n`;
            detalle += `💰 Total: S/ ${(pedido.total || 0).toFixed(2)}\n`;
            detalle += `📊 Estado: ${pedido.estado || 'pendiente'}\n\n`;
            
            if (pedido.productos && pedido.productos.length > 0) {
                detalle += `🛍️ Productos:\n`;
                pedido.productos.forEach((producto, index) => {
                    detalle += `${index + 1}. ${producto.nombre} - S/ ${producto.precio} x ${producto.cantidad}\n`;
                });
            }
            
            alert(detalle);
        }
    } catch (error) {
        console.error("Error viendo detalle:", error);
    }
};

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    cargarPedidos();
});