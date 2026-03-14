package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.FlujoCaja;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface FlujoCajaRepository extends JpaRepository<FlujoCaja, Long> {

    // Buscar flujo de caja abierto del día actual
    @Query("SELECT fc FROM FlujoCaja fc WHERE fc.fechaCierre IS NULL ORDER BY fc.fechaApertura DESC LIMIT 1")
    Optional<FlujoCaja> findCajaAbierta();

    // Buscar flujos de caja por fecha
    List<FlujoCaja> findByFechaAperturaBetween(LocalDateTime fechaInicio, LocalDateTime fechaFin);

    // Buscar cajas cerradas en un rango de fechas
    @Query("SELECT fc FROM FlujoCaja fc WHERE fc.fechaCierre IS NOT NULL AND DATE(fc.fechaCierre) BETWEEN :fechaInicio AND :fechaFin")
    List<FlujoCaja> findCajasCerradasEntreFechas(LocalDate fechaInicio, LocalDate fechaFin);

    // Verificar si hay una caja abierta
    @Query("SELECT COUNT(fc) > 0 FROM FlujoCaja fc WHERE fc.fechaCierre IS NULL")
    boolean existeCajaAbierta();
}
