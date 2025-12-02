import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    getDocs,
    query,
    where,
    orderBy 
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

// Cargar pedidos del cliente
async function cargarPedidosCliente() {
    try {
        const user = auth.currentUser;
        if (!user) return;

        document.getElementById('userEmail').textContent = user.email;

        const q = query(
            collection(db, "pedidos"), 
            where("clienteId", "==", user.uid),
            orderBy("timestamp", "desc")
        );
        
        const querySnapshot = await getDocs(q);
        const container = document.getElementById('pedidosCliente');
        
        if (querySnapshot.empty) {
            container.innerHTML = `
                <div class="text-center py-4">
                    <div class="display-1 text-muted">📦</div>
                    <h4>No tienes pedidos aún</h4>
                    <p class="text-muted">Realiza tu primera compra para ver tus pedidos aquí</p>
                    <a href="cliente-productos.html" class="btn btn-primary">Comenzar a Comprar</a>
                </div>
            `;
            return;
        }

        let html = '<div class="table-responsive"><table class="table table-striped"><thead><tr><th>ID</th><th>Fecha</th><th>Productos</th><th>Total</th><th>Estado</th></tr></thead><tbody>';
        
        querySnapshot.forEach((doc) => {
            const pedido = doc.data();
            html += `
                <tr>
                    <td>${doc.id.substring(0, 8)}...</td>
                    <td>${pedido.fecha || 'N/A'}</td>
                    <td>${pedido.productos ? pedido.productos.length : 0} productos</td>
                    <td>S/ ${(pedido.total || 0).toFixed(2)}</td>
                    <td><span class="badge ${pedido.estado === 'completado' ? 'bg-success' : 'bg-warning'}">${pedido.estado || 'pendiente'}</span></td>
                </tr>
            `;
        });
        
        html += '</tbody></table></div>';
        container.innerHTML = html;

    } catch (error) {
        console.error("Error cargando pedidos:", error);
        document.getElementById('pedidosCliente').innerHTML = '<div class="alert alert-danger">Error cargando pedidos</div>';
    }
}

window.verPerfil = function() {
    const user = auth.currentUser;
    if (user) {
        alert(`Perfil de Cliente:\n\nEmail: ${user.email}\nUID: ${user.uid}\n\nEsta función puede expandirse para editar perfil.`);
    }
};

// Inicializar
document.addEventListener('DOMContentLoaded', function() {
    cargarPedidosCliente();
});