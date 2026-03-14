package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Persona;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PersonaRepository extends JpaRepository<Persona, Long> {

    // Buscar persona por email (único)
    Optional<Persona> findByEmail(String email);

    // Verificar si existe un email
    boolean existsByEmail(String email);
}
