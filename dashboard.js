import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    getDocs,
    query,
    orderBy,
    where,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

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

// 📊 CARGAR ESTADÍSTICAS DEL DASHBOARD
async function cargarEstadisticas() {
    try {
        console.log("📊 Cargando estadísticas...");
        
        // Obtener todos los pedidos
        const querySnapshot = await getDocs(collection(db, "pedidos"));
        const pedidos = [];
        
        querySnapshot.forEach((doc) => {
            pedidos.push({ id: doc.id, ...doc.data() });
        });

        // Calcular estadísticas
        const totalVentas = pedidos.reduce((sum, pedido) => sum + (pedido.total || 0), 0);
        const totalPedidos = pedidos.length;
        const pedidosPendientes = pedidos.filter(p => p.estado === 'pendiente').length;
        const pedidosCompletados = pedidos.filter(p => p.estado === 'completado').length;

        // Actualizar la UI
        document.getElementById('totalVentas').textContent = `S/ ${totalVentas.toFixed(2)}`;
        document.getElementById('totalPedidos').textContent = totalPedidos;
        document.getElementById('pedidosPendientes').textContent = pedidosPendientes;
        document.getElementById('pedidosCompletados').textContent = pedidosCompletados;

        console.log("✅ Estadísticas cargadas:", { totalVentas, totalPedidos, pedidosPendientes, pedidosCompletados });

    } catch (error) {
        console.error("❌ Error cargando estadísticas:", error);
    }
}

// 📋 CARGAR LISTA DE PEDIDOS
async function cargarPedidos() {
    try {
        const pedidosContainer = document.getElementById('listaPedidos');
        if (!pedidosContainer) return;

        const q = query(collection(db, "pedidos"), orderBy("timestamp", "desc"));
        const querySnapshot = await getDocs(q);
        
        pedidosContainer.innerHTML = '';
        
        if (querySnapshot.empty) {
            pedidosContainer.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No hay pedidos registrados</td></tr>';
            return;
        }

        querySnapshot.forEach((doc) => {
            const pedido = { id: doc.id, ...doc.data() };
            const fecha = pedido.fecha || new Date().toLocaleDateString();
            const productosCount = pedido.productos ? pedido.productos.length : 0;
            
            const fila = `
                <tr>
                    <td>${pedido.id.substring(0, 8)}...</td>
                    <td>${fecha}</td>
                    <td>${productosCount} productos</td>
                    <td>S/ ${(pedido.total || 0).toFixed(2)}</td>
                    <td>
                        <span class="badge ${pedido.estado === 'completado' ? 'bg-success' : 'bg-warning'}">
                            ${pedido.estado || 'pendiente'}
                        </span>
                    </td>
                    <td>
                        <button class="btn btn-sm btn-outline-primary" onclick="verDetallePedido('${doc.id}')">
                            Ver
                        </button>
                    </td>
                </tr>
            `;
            
            pedidosContainer.innerHTML += fila;
        });

    } catch (error) {
        console.error("❌ Error cargando pedidos:", error);
    }
}

// 👁️ VER DETALLE DE PEDIDO
window.verDetallePedido = async function(pedidoId) {
    try {
        // Aquí puedes implementar un modal con los detalles
        console.log("📦 Viendo detalle del pedido:", pedidoId);
        alert(`Detalle del pedido ${pedidoId}\n\nEsta función se puede expandir para mostrar todos los productos del pedido.`);
    } catch (error) {
        console.error("❌ Error viendo detalle:", error);
    }
}

// 📈 CARGAR GRÁFICO DE VENTAS (simplificado)
async function cargarGraficoVentas() {
    try {
        const querySnapshot = await getDocs(collection(db, "pedidos"));
        const pedidos = [];
        
        querySnapshot.forEach((doc) => {
            pedidos.push({ id: doc.id, ...doc.data() });
        });

        // Agrupar ventas por día (ejemplo simplificado)
        const ventasPorDia = {};
        pedidos.forEach(pedido => {
            const fecha = pedido.fecha || new Date().toLocaleDateString();
            ventasPorDia[fecha] = (ventasPorDia[fecha] || 0) + (pedido.total || 0);
        });

        console.log("📈 Datos para gráfico:", ventasPorDia);
        
        // Aquí podrías integrar con Chart.js o otra librería
        document.getElementById('graficoVentas').innerHTML = `
            <div class="alert alert-info">
                <strong>📊 Gráfico de Ventas</strong><br>
                Total de días con ventas: ${Object.keys(ventasPorDia).length}<br>
                Integrar con Chart.js para gráficos interactivos
            </div>
        `;

    } catch (error) {
        console.error("❌ Error cargando gráfico:", error);
    }
}

// 🔄 ACTUALIZAR ESTADO DE PEDIDO
window.actualizarEstadoPedido = async function(pedidoId, nuevoEstado) {
    try {
        // Aquí implementarías la actualización del estado
        console.log("🔄 Actualizando pedido:", pedidoId, "a estado:", nuevoEstado);
        alert(`Pedido ${pedidoId} actualizado a: ${nuevoEstado}`);
    } catch (error) {
        console.error("❌ Error actualizando estado:", error);
    }
}

// 🎯 INICIALIZAR DASHBOARD
document.addEventListener('DOMContentLoaded', function() {
    console.log("🚀 Inicializando Dashboard Admin...");
    
    // Cargar todos los datos
    cargarEstadisticas();
    cargarPedidos();
    cargarGraficoVentas();
    
    // Actualizar en tiempo real cada 30 segundos
    setInterval(() => {
        cargarEstadisticas();
        cargarPedidos();
    }, 30000);
});

// 📤 EXPORTAR REPORTE
window.exportarReporte = function() {
    console.log("📤 Exportando reporte...");
    alert("Función de exportación activada. Se puede implementar generación de PDF/Excel.");
}