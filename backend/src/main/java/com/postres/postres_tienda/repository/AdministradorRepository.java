package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Administrador;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AdministradorRepository extends JpaRepository<Administrador, Long> {

    // Buscar administrador por email
    Optional<Administrador> findByEmail(String email);

    // Buscar por nivel de acceso
    Optional<Administrador> findByNivelAcceso(Integer nivelAcceso);
}