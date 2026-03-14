import axios from "axios";

const API_BASE_URL = "http://localhost:8080/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para manejar errores 404 de usuario no encontrado
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Si es error 404 en endpoints de cliente/carrito/favoritos
    if (error.response?.status === 404) {
      const url = error.config?.url || "";
      if (
        url.includes("/clientes/") ||
        url.includes("/carrito/cliente/") ||
        url.includes("/favoritos/cliente/")
      ) {
        console.error("Usuario no encontrado (404) - limpiando sesión");
        localStorage.removeItem("user");
        // Solo redirigir si no estamos ya en login/registro
        if (
          !window.location.pathname.includes("iniciar-sesion") &&
          !window.location.pathname.includes("registro")
        ) {
          window.location.href = "/iniciar-sesion";
        }
      }
    }
    return Promise.reject(error);
  }
);

const apiService = {
  // Login
  iniciarSesion: async (email, password) => {
    try {
      const response = await apiClient.post("/clientes/login", {
        email,
        password,
      });

      if (response.data) {
        localStorage.setItem("user", JSON.stringify(response.data));
        return { success: true, data: response.data };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Credenciales incorrectas",
      };
    }
  },

  // Registro
  registrar: async (userData) => {
    try {
      const response = await apiClient.post("/clientes/registro", userData);
      // No guardamos el usuario en localStorage hasta que verifique su email
      return { success: true, data: response.data };
    } catch (error) {
      // Si hay errores de validación por campo desde el backend
      if (error.response?.data?.fieldErrors) {
        return {
          success: false,
          fieldErrors: error.response.data.fieldErrors,
        };
      }
      // Si hay un mensaje de error general
      if (error.response?.data?.message) {
        return {
          success: false,
          message: error.response.data.message,
        };
      }
      // Error general sin estructura específica
      return {
        success: false,
        message: "Error al registrar usuario. Por favor, intenta de nuevo.",
      };
    }
  },

  // Logout
  cerrarSesion: () => {
    localStorage.removeItem("user");
  },

  // Obtener usuario actual
  obtenerUsuarioActual: () => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  },

  // Verificar si está autenticado
  estaAutenticado: () => {
    return localStorage.getItem("user") !== null;
  },

  // Obtener cliente por ID
  obtenerClientePorId: async (id) => {
    try {
      const response = await apiClient.get(`/clientes/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al obtener datos del cliente",
      };
    }
  },

  // Actualizar perfil
  actualizarPerfil: async (id, userData) => {
    try {
      const response = await apiClient.put(`/clientes/${id}`, userData);
      return { success: true, data: response.data };
    } catch (error) {
      console.error("Error completo del backend:", error.response?.data);
      console.error("Errores de validación:", error.response?.data?.errors);
      // Si hay errores de validación por campo
      if (error.response?.data?.errors) {
        return {
          success: false,
          fieldErrors: error.response.data.errors,
          message:
            error.response.data.message || "Error de validación en los campos",
        };
      }
      // Error general
      return {
        success: false,
        message: error.response?.data?.message || "Error al actualizar perfil",
      };
    }
  },

  // Solicitar código de recuperación
  solicitarRecuperacionPassword: async (email) => {
    try {
      const response = await apiClient.post(
        "/clientes/recuperar-password/solicitar",
        { email }
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Error al enviar el código de recuperación",
      };
    }
  },

  // Verificar código de recuperación
  verificarCodigoRecuperacion: async (email, codigo) => {
    try {
      const response = await apiClient.post(
        "/clientes/recuperar-password/verificar",
        { email, codigo }
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Código incorrecto",
      };
    }
  },

  // Cambiar contraseña con código de recuperación
  cambiarPasswordRecuperacion: async (email, codigo, nuevaPassword) => {
    try {
      const response = await apiClient.post(
        "/clientes/recuperar-password/cambiar",
        { email, codigo, nuevaPassword }
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al cambiar la contraseña",
      };
    }
  },

  // Verificar email con token
  verificarEmail: async (token) => {
    try {
      const response = await apiClient.get(
        `/clientes/verificar-email/${token}`
      );
      return { success: true, message: response.data.message };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Error al verificar el email. El enlace puede haber expirado.",
      };
    }
  },

  // Obtener favoritos de un cliente
  obtenerFavoritos: async (clienteId) => {
    try {
      const response = await apiClient.get(`/favoritos/cliente/${clienteId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener favoritos",
      };
    }
  },

  // Agregar producto a favoritos
  agregarAFavoritos: async (clienteId, productoId) => {
    try {
      const response = await apiClient.post("/favoritos", {
        clienteId,
        productoId,
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al agregar a favoritos",
      };
    }
  },

  // Eliminar de favoritos
  eliminarDeFavoritos: async (clienteId, productoId) => {
    try {
      await apiClient.delete(
        `/favoritos/cliente/${clienteId}/producto/${productoId}`
      );
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al eliminar de favoritos",
      };
    }
  },

  // Verificar si un producto está en favoritos
  esFavorito: async (clienteId, productoId) => {
    try {
      const response = await apiClient.get(
        `/favoritos/cliente/${clienteId}/producto/${productoId}/existe`
      );
      return { success: true, isFavorite: response.data.esFavorito };
    } catch (error) {
      return { success: false, isFavorite: false };
    }
  },

  // Contar favoritos
  contarFavoritos: async (clienteId) => {
    try {
      const response = await apiClient.get(
        `/favoritos/cliente/${clienteId}/contar`
      );
      return { success: true, total: response.data.total };
    } catch (error) {
      return { success: false, total: 0 };
    }
  },

  // Obtener carrito de un cliente
  obtenerCarrito: async (clienteId) => {
    try {
      const response = await apiClient.get(`/carrito/cliente/${clienteId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener carrito",
      };
    }
  },

  // Obtener resumen del carrito con totales
  obtenerResumenCarrito: async (clienteId) => {
    try {
      const response = await apiClient.get(
        `/carrito/cliente/${clienteId}/resumen`
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Error al obtener resumen del carrito",
      };
    }
  },

  // Agregar producto al carrito
  agregarAlCarrito: async (clienteId, inventarioId, cantidad = 1) => {
    try {
      const response = await apiClient.post("/carrito", {
        clienteId,
        inventarioId,
        cantidad,
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al agregar al carrito",
      };
    }
  },

  // Actualizar cantidad en el carrito
  actualizarCantidadCarrito: async (clienteId, inventarioId, cantidad) => {
    try {
      const response = await apiClient.put(
        `/carrito/cliente/${clienteId}/inventario/${inventarioId}`,
        { cantidad }
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al actualizar cantidad",
      };
    }
  },

  // Eliminar del carrito
  eliminarDelCarrito: async (clienteId, inventarioId) => {
    try {
      await apiClient.delete(
        `/carrito/cliente/${clienteId}/inventario/${inventarioId}`
      );
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al eliminar del carrito",
      };
    }
  },

  // Vaciar carrito
  vaciarCarrito: async (clienteId) => {
    try {
      await apiClient.delete(`/carrito/cliente/${clienteId}`);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al vaciar carrito",
      };
    }
  },

  // Contar items del carrito
  contarItemsCarrito: async (clienteId) => {
    try {
      const response = await apiClient.get(
        `/carrito/cliente/${clienteId}/contar`
      );
      return { success: true, total: response.data.total };
    } catch (error) {
      return { success: false, total: 0 };
    }
  },

  // Obtener todas las categorías padre
  obtenerCategoriasPadre: async () => {
    try {
      const response = await apiClient.get("/categorias/padre");
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener categorías",
      };
    }
  },

  // Obtener categoría por ID
  obtenerCategoriaPorId: async (id) => {
    try {
      const response = await apiClient.get(`/categorias/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener categoría",
      };
    }
  },

  // Obtener todas las categorías
  obtenerCategorias: async () => {
    try {
      const response = await apiClient.get("/categorias");
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener categorías",
      };
    }
  },

  // Obtener todos los productos
  obtenerProductos: async () => {
    try {
      const response = await apiClient.get("/productos");
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener productos",
      };
    }
  },

  // Obtener productos destacados
  obtenerProductosDestacados: async () => {
    try {
      const response = await apiClient.get("/productos/destacados");
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Error al obtener productos destacados",
      };
    }
  },

  // Obtener productos por categoría
  obtenerProductosPorCategoria: async (categoriaId) => {
    try {
      const response = await apiClient.get(
        `/productos/categoria/${categoriaId}`
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener productos",
      };
    }
  },

  // Obtener producto por ID
  obtenerProductoPorId: async (id) => {
    try {
      const response = await apiClient.get(`/productos/${id}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener producto",
      };
    }
  },

  // Agregar a favoritos
  agregarAFavoritos: async (clienteId, productoId) => {
    try {
      const response = await apiClient.post("/favoritos", {
        clienteId,
        productoId,
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al agregar a favoritos",
      };
    }
  },

  // Obtener favoritos del cliente
  obtenerFavoritos: async (clienteId) => {
    try {
      const response = await apiClient.get(`/favoritos/cliente/${clienteId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener favoritos",
      };
    }
  },

  // Verificar si un producto está en favoritos
  verificarFavorito: async (clienteId, productoId) => {
    try {
      const response = await apiClient.get(
        `/favoritos/cliente/${clienteId}/producto/${productoId}`
      );
      return { success: true, esFavorito: response.data.esFavorito };
    } catch (error) {
      return { success: false, esFavorito: false };
    }
  },

  // Crear pedido
  crearPedido: async (datosPedido) => {
    try {
      const response = await apiClient.post("/pedidos", datosPedido);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al crear pedido",
      };
    }
  },

  // Obtener pedido por ID
  obtenerPedidoPorId: async (pedidoId) => {
    try {
      const response = await apiClient.get(`/pedidos/${pedidoId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener pedido",
      };
    }
  },

  // Obtener pedidos del cliente
  obtenerPedidosCliente: async (clienteId) => {
    try {
      const response = await apiClient.get(`/pedidos/cliente/${clienteId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener pedidos",
      };
    }
  },

  // Actualizar estado del pedido
  actualizarEstadoPedido: async (pedidoId, nuevoEstado) => {
    try {
      const response = await apiClient.put(`/pedidos/${pedidoId}/estado`, {
        estado: nuevoEstado,
      });
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Error al actualizar estado del pedido",
      };
    }
  },

  // Procesar pago
  procesarPago: async (datosTransaccion) => {
    try {
      const response = await apiClient.post("/transacciones", datosTransaccion);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al procesar pago",
      };
    }
  },

  // Obtener transacciones del cliente
  obtenerTransaccionesCliente: async (clienteId) => {
    try {
      const response = await apiClient.get(
        `/transacciones/cliente/${clienteId}`
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al obtener transacciones",
      };
    }
  },

  // Obtener transacción por pedido
  obtenerTransaccionPorPedido: async (pedidoId) => {
    try {
      const response = await apiClient.get(`/transacciones/pedido/${pedidoId}`);
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al obtener transacción",
      };
    }
  },

  // ==================== DIRECCIONES ====================

  // Obtener todas las direcciones del cliente
  obtenerMisDirecciones: async () => {
    try {
      const usuario = apiService.obtenerUsuarioActual();
      const response = await apiClient.get(
        `/cliente/direcciones?clienteId=${usuario.id}`
      );
      return { success: true, data: response.data };
    } catch (error) {
      console.error("Error al obtener direcciones:", error);
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al obtener direcciones",
      };
    }
  },

  // Obtener dirección por ID
  obtenerDireccionPorId: async (id) => {
    try {
      const usuario = apiService.obtenerUsuarioActual();
      const response = await apiClient.get(
        `/cliente/direcciones/${id}?clienteId=${usuario.id}`
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al obtener dirección",
      };
    }
  },

  // Crear nueva dirección
  crearDireccion: async (clienteId, datos) => {
    try {
      const response = await apiClient.post(
        `/cliente/direcciones?clienteId=${clienteId}`,
        datos
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al crear dirección",
      };
    }
  },

  // Actualizar dirección
  actualizarDireccion: async (id, datos) => {
    try {
      const usuario = apiService.obtenerUsuarioActual();
      const response = await apiClient.put(
        `/cliente/direcciones/${id}?clienteId=${usuario.id}`,
        datos
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message || "Error al actualizar dirección",
      };
    }
  },

  // Eliminar dirección
  eliminarDireccion: async (id) => {
    try {
      const usuario = apiService.obtenerUsuarioActual();
      const response = await apiClient.delete(
        `/cliente/direcciones/${id}?clienteId=${usuario.id}`
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Error al eliminar dirección",
      };
    }
  },

  // Establecer dirección como predeterminada
  establecerDireccionPredeterminada: async (id) => {
    try {
      const usuario = apiService.obtenerUsuarioActual();
      const response = await apiClient.patch(
        `/cliente/direcciones/${id}/predeterminada?clienteId=${usuario.id}`
      );
      return { success: true, data: response.data };
    } catch (error) {
      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Error al establecer dirección predeterminada",
      };
    }
  },
};

export default apiService;
