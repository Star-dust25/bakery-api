package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.DetallePedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DetallePedidoRepository extends JpaRepository<DetallePedido, Long> {

    // Buscar detalles por pedido
    List<DetallePedido> findByPedidoId(Long pedidoId);

    // Buscar detalles por inventario (para análisis de productos vendidos)
    List<DetallePedido> findByInventarioId(Long inventarioId);

    // Obtener productos más vendidos por cantidad
    @Query("SELECT dp.inventario.producto.nombre, SUM(dp.cantidad) as total " +
            "FROM DetallePedido dp " +
            "GROUP BY dp.inventario.producto.id " +
            "ORDER BY total DESC " +
            "LIMIT 10")
    List<Object[]> getProductosMasVendidos();
}
