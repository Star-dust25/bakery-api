package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.MovimientoCaja;
import com.postres.postres_tienda.model.enums.TipoMovimiento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;

@Repository
public interface MovimientoCajaRepository extends JpaRepository<MovimientoCaja, Long> {

    // Buscar movimientos por flujo de caja
    List<MovimientoCaja> findByFlujoCajaId(Long flujoCajaId);

    // Buscar movimientos por tipo
    List<MovimientoCaja> findByFlujoCajaIdAndTipo(Long flujoCajaId, TipoMovimiento tipo);

    // Calcular total de ingresos de un flujo de caja
    @Query("SELECT SUM(m.monto) FROM MovimientoCaja m WHERE m.flujoCaja.id = :flujoCajaId AND m.tipo = 'INGRESO'")
    BigDecimal getTotalIngresos(@Param("flujoCajaId") Long flujoCajaId);

    // Calcular total de egresos de un flujo de caja
    @Query("SELECT SUM(m.monto) FROM MovimientoCaja m WHERE m.flujoCaja.id = :flujoCajaId AND m.tipo = 'EGRESO'")
    BigDecimal getTotalEgresos(@Param("flujoCajaId") Long flujoCajaId);
}
