import React, { createContext, useContext, useState, useEffect } from "react";
import apiService from "../services/apiService";

const ContextoCarrito = createContext();

export const usarCarrito = () => {
  const contexto = useContext(ContextoCarrito);
  if (!contexto) {
    throw new Error("usarCarrito debe usarse dentro de ProveedorCarrito");
  }
  return contexto;
};

export const ProveedorCarrito = ({ children }) => {
  const [contadorCarrito, establecerContadorCarrito] = useState(0);
  const [resumenCarrito, establecerResumenCarrito] = useState(null);
  const usuario = apiService.obtenerUsuarioActual();

  // Cargar carrito inicial
  useEffect(() => {
    if (usuario?.id) {
      cargarCarrito();
    } else {
      establecerContadorCarrito(0);
      establecerResumenCarrito(null);
    }
  }, [usuario?.id]);

  const cargarCarrito = async () => {
    if (!usuario?.id) return;

    const respuesta = await apiService.obtenerResumenCarrito(usuario.id);
    if (respuesta.success) {
      establecerResumenCarrito(respuesta.data);
      establecerContadorCarrito(respuesta.data.totalItems || 0);
    }
  };

  const agregarAlCarrito = async (inventarioId, cantidad = 1) => {
    if (!usuario?.id) {
      return { success: false, needsLogin: true };
    }

    const respuesta = await apiService.agregarAlCarrito(
      usuario.id,
      inventarioId,
      cantidad
    );

    if (respuesta.success) {
      await cargarCarrito(); // Recargar para actualizar contador
      return { success: true };
    }

    return { success: false, message: respuesta.message };
  };

  const actualizarCantidad = async (inventarioId, cantidad) => {
    if (!usuario?.id) return { success: false };

    const respuesta = await apiService.actualizarCantidadCarrito(
      usuario.id,
      inventarioId,
      cantidad
    );

    if (respuesta.success) {
      await cargarCarrito();
      return { success: true };
    }

    return { success: false, message: respuesta.message };
  };

  const eliminarDelCarrito = async (inventarioId) => {
    if (!usuario?.id) return { success: false };

    const respuesta = await apiService.eliminarDelCarrito(
      usuario.id,
      inventarioId
    );

    if (respuesta.success) {
      await cargarCarrito();
      return { success: true };
    }

    return { success: false, message: respuesta.message };
  };

  const vaciarCarrito = async () => {
    if (!usuario?.id) return { success: false };

    const respuesta = await apiService.vaciarCarrito(usuario.id);

    if (respuesta.success) {
      establecerContadorCarrito(0);
      establecerResumenCarrito(null);
      return { success: true };
    }

    return { success: false, message: respuesta.message };
  };

  const valor = {
    contadorCarrito,
    resumenCarrito,
    cargarCarrito,
    agregarAlCarrito,
    actualizarCantidad,
    eliminarDelCarrito,
    vaciarCarrito,
    limpiarCarrito: vaciarCarrito,
  };

  return (
    <ContextoCarrito.Provider value={valor}>
      {children}
    </ContextoCarrito.Provider>
  );
};
