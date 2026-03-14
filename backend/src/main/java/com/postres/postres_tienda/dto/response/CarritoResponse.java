package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

// DTO para respuestas de carrito
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CarritoResponse {

    private Long id;
    private Long clienteId;
    private InventarioResumenResponse inventario;
    private Integer cantidad;
    private BigDecimal precioUnitario;
    private BigDecimal subtotal;
    private LocalDateTime fechaAgregado;
    private LocalDateTime fechaActualizado;

    // DTO para resumen de inventario en respuestas de carrito
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InventarioResumenResponse {
        private Long id;
        private ProductoResumenResponse producto;
        private String nombreOpcion;
        private String valorOpcion;
        private Integer stock;
        private Boolean disponible;
    }

    // DTO para resumen de producto en respuestas de carrito
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductoResumenResponse {
        private Long id;
        private String nombre;
        private String slug;
        private String imagenPrincipal;
        private List<String> imagenes;
    }
}
