import React, { createContext, useContext, useState, useEffect } from "react";
import apiService from "../services/apiService";

const ContextoFavoritos = createContext();

export const usarFavoritos = () => {
  const contexto = useContext(ContextoFavoritos);
  if (!contexto) {
    throw new Error("usarFavoritos debe usarse dentro de ProveedorFavoritos");
  }
  return contexto;
};

export const ProveedorFavoritos = ({ children }) => {
  const [favoritos, establecerFavoritos] = useState(new Set());
  const [contadorFavoritos, establecerContadorFavoritos] = useState(0);
  const usuario = apiService.obtenerUsuarioActual();

  // Cargar favoritos iniciales
  useEffect(() => {
    if (usuario?.id) {
      cargarFavoritos();
    } else {
      establecerFavoritos(new Set());
      establecerContadorFavoritos(0);
    }
  }, [usuario?.id]);

  const cargarFavoritos = async () => {
    if (!usuario?.id) return;

    const respuestaFavoritos = await apiService.obtenerFavoritos(usuario.id);
    if (respuestaFavoritos.success) {
      const conjuntoFavoritos = new Set(
        respuestaFavoritos.data.map((fav) => fav.producto.id)
      );
      establecerFavoritos(conjuntoFavoritos);
      establecerContadorFavoritos(conjuntoFavoritos.size);
    }
  };

  const agregarFavorito = async (productoId) => {
    if (!usuario?.id) {
      return { success: false, needsLogin: true };
    }

    const respuestaAgregar = await apiService.agregarAFavoritos(
      usuario.id,
      productoId
    );

    if (respuestaAgregar.success) {
      establecerFavoritos((previo) => {
        const nuevoConjunto = new Set([...previo, productoId]);
        establecerContadorFavoritos(nuevoConjunto.size);
        return nuevoConjunto;
      });
      return { success: true };
    }

    return { success: false, message: respuestaAgregar.message };
  };

  const eliminarFavorito = async (productoId) => {
    if (!usuario?.id) return { success: false };

    const respuestaEliminar = await apiService.eliminarDeFavoritos(
      usuario.id,
      productoId
    );

    if (respuestaEliminar.success) {
      establecerFavoritos((previo) => {
        const nuevoConjunto = new Set(previo);
        nuevoConjunto.delete(productoId);
        establecerContadorFavoritos(nuevoConjunto.size);
        return nuevoConjunto;
      });
      return { success: true };
    }

    return { success: false, message: respuestaEliminar.message };
  };

  const esFavorito = (productoId) => {
    return favoritos.has(productoId);
  };

  const valor = {
    favoritos,
    contadorFavoritos,
    agregarFavorito,
    eliminarFavorito,
    esFavorito,
    cargarFavoritos,
  };

  return (
    <ContextoFavoritos.Provider value={valor}>
      {children}
    </ContextoFavoritos.Provider>
  );
};
