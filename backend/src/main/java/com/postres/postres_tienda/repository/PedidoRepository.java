package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Pedido;
import com.postres.postres_tienda.model.enums.EstadoPedido;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    // Buscar pedido por código (único)
    Optional<Pedido> findByCodigo(String codigo);

    // Verificar si existe un código
    boolean existsByCodigo(String codigo);

    // Buscar pedidos por cliente
    List<Pedido> findByClienteId(Long clienteId);

    // Verificar si una dirección está siendo usada en algún pedido
    boolean existsByDireccionEnvioId(Long direccionId);

    // Buscar pedidos por cliente ordenados por fecha
    List<Pedido> findByClienteIdOrderByFechaCreacionDesc(Long clienteId);

    // Buscar pedidos por estado
    List<Pedido> findByEstado(EstadoPedido estado);

    // Buscar pedidos por estado y cliente
    List<Pedido> findByClienteIdAndEstado(Long clienteId, EstadoPedido estado);

    // Buscar pedidos en un rango de fechas
    List<Pedido> findByFechaCreacionBetween(LocalDateTime fechaInicio, LocalDateTime fechaFin);

    // Obtener total de ventas del día
    @Query("SELECT SUM(p.montoTotal) FROM Pedido p WHERE DATE(p.fechaCreacion) = CURRENT_DATE AND p.estado != 'CANCELADO'")
    Double getTotalVentasDelDia();

    // Contar pedidos pendientes
    @Query("SELECT COUNT(p) FROM Pedido p WHERE p.estado = :estado")
    Long countByEstado(@Param("estado") EstadoPedido estado);
}
