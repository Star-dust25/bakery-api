package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Direccion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DireccionRepository extends JpaRepository<Direccion, Long> {

    // Buscar direcciones por cliente
    List<Direccion> findByClienteId(Long clienteId);

    // Buscar dirección predeterminada de un cliente
    Optional<Direccion> findByClienteIdAndEsPredeterminadaTrue(Long clienteId);

    // Buscar direcciones por zona de reparto
    List<Direccion> findByZonaReparto(String zonaReparto);
}
