package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Favorito;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FavoritoRepository extends JpaRepository<Favorito, Long> {

        // Buscar favoritos por cliente con detalles del producto e imágenes
        @Query("SELECT f FROM Favorito f " +
                        "JOIN FETCH f.producto p " +
                        "LEFT JOIN FETCH p.imagenes " +
                        "WHERE f.cliente.id = :clienteId " +
                        "ORDER BY f.fechaAgregado DESC")
        List<Favorito> findByClienteIdWithProducto(@Param("clienteId") Long clienteId);

        // Verificar si un favorito existe por cliente y producto
        @Query("SELECT COUNT(f) > 0 FROM Favorito f " +
                        "WHERE f.cliente.id = :clienteId AND f.producto.id = :productoId")
        boolean existsByClienteIdAndProductoId(
                        @Param("clienteId") Long clienteId,
                        @Param("productoId") Long productoId);

        // Buscar favorito por cliente y producto
        Optional<Favorito> findByClienteIdAndProductoId(Long clienteId, Long productoId);

        // Eliminar favorito por cliente y producto
        void deleteByClienteIdAndProductoId(Long clienteId, Long productoId);

        // Contar favoritos por cliente
        long countByClienteId(Long clienteId);
}
