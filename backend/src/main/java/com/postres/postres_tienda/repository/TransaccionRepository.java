package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Transaccion;
import com.postres.postres_tienda.model.enums.EstadoTransaccion;
import com.postres.postres_tienda.model.enums.MetodoPago;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TransaccionRepository extends JpaRepository<Transaccion, Long> {

    // Buscar transacción por pedido
    Optional<Transaccion> findByPedidoId(Long pedidoId);

    // Buscar transacciones por estado
    List<Transaccion> findByEstado(EstadoTransaccion estado);

    // Buscar transacciones por método de pago
    List<Transaccion> findByMetodoPago(MetodoPago metodoPago);

    // Buscar transacciones en un rango de fechas
    List<Transaccion> findByFechaTransaccionBetween(LocalDateTime fechaInicio, LocalDateTime fechaFin);

    // Obtener total de transacciones confirmadas del día
    @Query("SELECT SUM(t.monto) FROM Transaccion t WHERE DATE(t.fechaTransaccion) = CURRENT_DATE AND t.estado = 'CONFIRMADO'")
    Double getTotalTransaccionesDelDia();
}
