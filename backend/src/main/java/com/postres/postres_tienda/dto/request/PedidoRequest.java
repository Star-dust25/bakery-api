package com.postres.postres_tienda.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

// DTO para solicitudes de pedido
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PedidoRequest {

    @NotNull(message = "El ID del cliente es obligatorio")
    private Long clienteId;

    @NotBlank(message = "El tipo de entrega es obligatorio")
    private String tipoEntrega; // DELIVERY o RECOJO_TIENDA

    // Solo requerido si tipoEntrega = DELIVERY
    private DireccionEnvioRequest direccionEnvio;

    @NotBlank(message = "El método de pago es obligatorio")
    private String metodoPago; // TARJETA, YAPE, PLIN, EFECTIVO

    private String notasEspeciales;

    private Integer anticipacionHoras;

    @NotEmpty(message = "El pedido debe tener al menos un producto")
    @Valid
    private List<DetallePedidoRequest> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DireccionEnvioRequest {
        @NotBlank(message = "La calle es obligatoria")
        private String calle;

        private String zonaReparto;

        private String referencia;

        private BigDecimal latitud;

        private BigDecimal longitud;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DetallePedidoRequest {
        @NotNull(message = "El ID del inventario es obligatorio")
        private Long inventarioId;

        @NotNull(message = "La cantidad es obligatoria")
        @Min(value = 1, message = "La cantidad debe ser al menos 1")
        private Integer cantidad;
    }
}
