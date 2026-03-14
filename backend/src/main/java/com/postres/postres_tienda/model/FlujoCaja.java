package com.postres.postres_tienda.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

// Entidad que representa un flujo de caja
@Entity
@Table(name = "flujo_caja")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class FlujoCaja {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "fecha_apertura", nullable = false)
    private LocalDateTime fechaApertura;

    @Column(name = "monto_apertura", precision = 10, scale = 2)
    private BigDecimal montoApertura;

    @Column(name = "fecha_cierre")
    private LocalDateTime fechaCierre;

    @Column(name = "monto_cierre", precision = 10, scale = 2)
    private BigDecimal montoCierre;

    // Relación de muchos a uno con Administrador
    @ManyToOne
    @JoinColumn(name = "id_administrador", nullable = false)
    private Administrador administrador;

    // Relación de uno a muchos con MovimientoCaja
    @OneToMany(mappedBy = "flujoCaja", cascade = CascadeType.ALL)
    private List<MovimientoCaja> movimientos;

    // Establece la fecha y hora actual antes de persistir
    @PrePersist
    protected void alCrear() {
        if (fechaApertura == null) {
            fechaApertura = LocalDateTime.now();
        }
    }
}
