package com.postres.postres_tienda.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

// Entidad que representa un token para la verificación de email
@Entity
@Table(name = "tokens_verificacion_email")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class TokenVerificacionEmail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String token;

    // Relación de muchos a uno con Cliente
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    @Column(nullable = false)
    private LocalDateTime fechaCreacion;

    @Column(nullable = false)
    private LocalDateTime fechaExpiracion;

    @Column(nullable = false)
    private Boolean verificado = false;

    private LocalDateTime fechaVerificacion;

    // Constructor para crear token
    public TokenVerificacionEmail(String token, Cliente cliente) {
        this.token = token;
        this.cliente = cliente;
        this.fechaCreacion = LocalDateTime.now();
        this.fechaExpiracion = LocalDateTime.now().plusHours(24); // 24 horas
        this.verificado = false;
    }

    public boolean isExpirado() {
        return LocalDateTime.now().isAfter(this.fechaExpiracion);
    }
}
