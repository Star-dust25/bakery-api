package com.postres.postres_tienda.model;

import com.postres.postres_tienda.model.enums.EstadoPedido;
import com.postres.postres_tienda.model.enums.TipoEntrega;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

// Entidad que representa un pedido realizado por un cliente
@Entity
@Table(name = "pedido")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 50)
    private String codigo;

    // Relación de muchos a uno con Cliente
    @ManyToOne
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;

    // Relación de muchos a uno con Direccion
    @ManyToOne
    @JoinColumn(name = "id_direccion_envio")
    private Direccion direccionEnvio;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo_entrega", nullable = false, length = 20)
    private TipoEntrega tipoEntrega;

    @Column(name = "metodo_pago", nullable = false, length = 20)
    private String metodoPago; // TARJETA, YAPE, PLIN, EFECTIVO

    @Column(name = "costo_envio", nullable = false, precision = 10, scale = 2)
    private BigDecimal costoEnvio = BigDecimal.ZERO;

    @Column(name = "fecha_creacion", nullable = false)
    private LocalDateTime fechaCreacion;

    @Column(name = "fecha_entrega_programada", nullable = false)
    private LocalDateTime fechaEntregaProgramada;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoPedido estado;

    @Column(name = "subtotal", nullable = false, precision = 10, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "monto_total", nullable = false, precision = 10, scale = 2)
    private BigDecimal montoTotal;

    @Column(name = "anticipacion_horas", nullable = false)
    private Integer anticipacionHoras = 0;

    @Column(name = "descuento", nullable = false, precision = 10, scale = 2)
    private BigDecimal descuento = BigDecimal.ZERO;

    @Column(name = "notas_especiales", nullable = false, columnDefinition = "TEXT")
    private String notasEspeciales = "";

    // Relación de uno a muchos con DetallePedido
    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<DetallePedido> detallesPedido;

    // Relación de uno a muchos con Transaccion
    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL)
    private List<Transaccion> transacciones;

    // Establece la fecha y hora actual antes de persistir
    @PrePersist
    protected void alCrear() {
        if (fechaCreacion == null) {
            fechaCreacion = LocalDateTime.now();
        }
        if (estado == null) {
            estado = EstadoPedido.PENDIENTE;
        }
        if (costoEnvio == null) {
            costoEnvio = BigDecimal.ZERO;
        }
        if (descuento == null) {
            descuento = BigDecimal.ZERO;
        }
        if (anticipacionHoras == null) {
            anticipacionHoras = 0;
        }
        if (notasEspeciales == null) {
            notasEspeciales = "";
        }
        if (fechaEntregaProgramada == null) {
            fechaEntregaProgramada = LocalDateTime.now().plusHours(2);
        }
    }
}
