package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Cliente;
import com.postres.postres_tienda.model.TokenVerificacionEmail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TokenVerificacionEmailRepository extends JpaRepository<TokenVerificacionEmail, Long> {

    // Buscar token por valor
    Optional<TokenVerificacionEmail> findByToken(String token);

    // Buscar token por cliente
    Optional<TokenVerificacionEmail> findByCliente(Cliente cliente);

    // Buscar tokens expirados y no verificados
    List<TokenVerificacionEmail> findByVerificadoFalseAndFechaExpiracionBefore(LocalDateTime fecha);

    // Eliminar tokens por cliente
    void deleteByCliente(Cliente cliente);
}
