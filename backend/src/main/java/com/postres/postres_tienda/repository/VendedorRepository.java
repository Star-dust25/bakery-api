package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Vendedor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VendedorRepository extends JpaRepository<Vendedor, Long> {

    // Buscar vendedor por email
    Optional<Vendedor> findByEmail(String email);

    // Buscar vendedores activos
    List<Vendedor> findByActivoTrue();

    // Buscar vendedores por turno
    List<Vendedor> findByTurno(String turno);
}
