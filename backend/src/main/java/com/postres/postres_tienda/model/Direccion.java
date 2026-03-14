package com.postres.postres_tienda.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

// Entidad que representa una dirección de un cliente
@Entity
@Table(name = "direccion")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Direccion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relación de muchos a uno con Cliente
    @ManyToOne
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;

    @Column(nullable = false, length = 255)
    private String calle;

    @Column(name = "zona_reparto", length = 100)
    private String zonaReparto;

    @Column(columnDefinition = "TEXT")
    private String referencia;

    @Column(name = "tel_contacto", length = 9)
    private String telContacto;

    @Column(precision = 10, scale = 7)
    private BigDecimal latitud;

    @Column(precision = 10, scale = 7)
    private BigDecimal longitud;

    @Column(name = "es_predeterminada", nullable = false)
    private Boolean esPredeterminada = false;
}
