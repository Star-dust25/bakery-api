package com.postres.postres_tienda.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

// Entidad que representa un carrito de compras
@Entity
@Table(name = "carrito")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Carrito {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relación de muchos a uno con Cliente
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cliente_id", nullable = false)
    private Cliente cliente;

    // Relación de muchos a uno con Inventario
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "inventario_id", nullable = false)
    private Inventario inventario;

    @Column(nullable = false)
    private Integer cantidad;

    @Column(name = "precio_unitario", nullable = false, precision = 10, scale = 2)
    private BigDecimal precioUnitario;

    @Column(name = "fecha_agregado", nullable = false)
    private LocalDateTime fechaAgregado;

    @Column(name = "fecha_actualizado")
    private LocalDateTime fechaActualizado;

    // Establece las fechas de creación y actualización antes de persistir
    @PrePersist
    protected void alCrear() {
        fechaAgregado = LocalDateTime.now();
        fechaActualizado = LocalDateTime.now();
    }

    // Establece la fecha de actualización antes de actualizar
    @PreUpdate
    protected void alActualizar() {
        fechaActualizado = LocalDateTime.now();
    }

    // Calcula el subtotal del carrito
    public BigDecimal calcularSubtotal() {
        return precioUnitario.multiply(BigDecimal.valueOf(cantidad));
    }
}
