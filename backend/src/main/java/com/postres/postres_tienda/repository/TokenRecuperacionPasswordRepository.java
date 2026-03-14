package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Cliente;
import com.postres.postres_tienda.model.TokenRecuperacionPassword;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TokenRecuperacionPasswordRepository extends JpaRepository<TokenRecuperacionPassword, Long> {

    // Buscar token por código
    Optional<TokenRecuperacionPassword> findByToken(String token);

    // Buscar token por cliente (el más reciente)
    Optional<TokenRecuperacionPassword> findTopByClienteOrderByFechaCreacionDesc(Cliente cliente);

    // Buscar tokens expirados y no utilizados
    List<TokenRecuperacionPassword> findByUtilizadoFalseAndFechaExpiracionBefore(LocalDateTime fecha);

    // Eliminar tokens por cliente
    void deleteByCliente(Cliente cliente);
}
