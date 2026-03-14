package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

// DTO para respuestas de pedido
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PedidoResponse {
    private Long id;
    private String codigo;
    private Long clienteId;
    private String clienteNombre;
    private String tipoEntrega; // DELIVERY o RECOJO_TIENDA
    private DireccionResponse direccionEnvio;
    private String metodoPago;
    private BigDecimal costoEnvio;
    private BigDecimal subtotal;
    private BigDecimal montoTotal;
    private BigDecimal descuento;
    private String estado;
    private LocalDateTime fechaCreacion;
    private LocalDateTime fechaEntregaProgramada;
    private Integer anticipacionHoras;
    private String notasEspeciales;
    private List<DetallePedidoResponse> detalles;

    // DTO para resumen de dirección en respuestas de pedido
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DireccionResponse {
        private Long id;
        private String calle;
        private String zonaReparto;
        private String referencia;
        private BigDecimal latitud;
        private BigDecimal longitud;
    }

    // DTO para resumen de detalle de pedido en respuestas de pedido
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DetallePedidoResponse {
        private Long id;
        private String productoNombre;
        private String productoImagen;
        private String sabor;
        private String tamaño;
        private Integer cantidad;
        private BigDecimal precioUnitario;
        private BigDecimal subtotal;
    }
}
