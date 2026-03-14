package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Carrito;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CarritoRepository extends JpaRepository<Carrito, Long> {

        // Buscar items del carrito por cliente con detalles de inventario y producto
        @Query("SELECT c FROM Carrito c " +
                        "JOIN FETCH c.inventario i " +
                        "JOIN FETCH i.producto p " +
                        "LEFT JOIN FETCH p.imagenes " +
                        "WHERE c.cliente.id = :clienteId " +
                        "ORDER BY c.fechaAgregado DESC")
        List<Carrito> findByClienteIdWithDetails(@Param("clienteId") Long clienteId);

        // Busca un item específico del carrito por cliente e inventario

        Optional<Carrito> findByClienteIdAndInventarioId(Long clienteId, Long inventarioId);

        // Verifica si un inventario ya está en el carrito del cliente
        boolean existsByClienteIdAndInventarioId(Long clienteId, Long inventarioId);

        // Elimina un item específico del carrito de un cliente
        void deleteByClienteIdAndInventarioId(Long clienteId, Long inventarioId);

        // Elimina todos los items del carrito de un cliente
        @Modifying
        @Query("DELETE FROM Carrito c WHERE c.cliente.id = :clienteId")
        void deleteAllByClienteId(@Param("clienteId") Long clienteId);

        // Cuenta el número de items en el carrito de un cliente
        long countByClienteId(Long clienteId);

        // Calcula el total del carrito para un cliente
        @Query("SELECT SUM(c.precioUnitario * c.cantidad) FROM Carrito c " +
                        "WHERE c.cliente.id = :clienteId")
        java.math.BigDecimal calculateTotalByClienteId(@Param("clienteId") Long clienteId);
}
