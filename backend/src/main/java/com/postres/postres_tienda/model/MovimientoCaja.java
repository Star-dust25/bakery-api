package com.postres.postres_tienda.model;

import com.postres.postres_tienda.model.enums.MetodoMovimiento;
import com.postres.postres_tienda.model.enums.TipoMovimiento;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

// Entidad que representa un movimiento de caja
@Entity
@Table(name = "movimiento_caja")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class MovimientoCaja {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relación de muchos a uno con FlujoCaja
    @ManyToOne
    @JoinColumn(name = "id_flujo_caja", nullable = false)
    private FlujoCaja flujoCaja;

    // Relación de muchos a uno con Transaccion
    @ManyToOne
    @JoinColumn(name = "id_transaccion")
    private Transaccion transaccion;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoMovimiento tipo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MetodoMovimiento metodo;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal monto;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(name = "fecha_movimiento", nullable = false)
    private LocalDateTime fechaMovimiento;

    // Establece la fecha y hora actual antes de persistir
    @PrePersist
    protected void alCrear() {
        if (fechaMovimiento == null) {
            fechaMovimiento = LocalDateTime.now();
        }
    }
}
