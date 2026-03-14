package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    // Buscar cliente por email
    Optional<Cliente> findByEmail(String email);

    // Verificar si existe email
    boolean existsByEmail(String email);

    // Buscar cliente por Google ID
    Optional<Cliente> findByGoogleId(String googleId);
}
