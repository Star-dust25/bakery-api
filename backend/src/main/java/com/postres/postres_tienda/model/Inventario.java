package com.postres.postres_tienda.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

// Entidad que representa un inventario de opciones para un producto
@Entity
@Table(name = "inventario")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Inventario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relación de muchos a uno con Producto
    @ManyToOne
    @JoinColumn(name = "id_producto", nullable = false)
    private Producto producto;

    @Column(name = "nombre_opcion", nullable = false, length = 50)
    private String nombreOpcion;

    @Column(name = "valor_opcion", nullable = false, length = 50)
    private String valorOpcion;

    @Column(name = "precio_adicional", precision = 10, scale = 2)
    private BigDecimal precioAdicional = BigDecimal.ZERO;

    @Column(nullable = false)
    private Integer stock = 0;

    // Relación de uno a muchos con DetallePedido
    @OneToMany(mappedBy = "inventario")
    private List<DetallePedido> detallesPedido;
}
