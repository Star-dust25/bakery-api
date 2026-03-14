package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

// DTO para respuestas de detalle de pedido
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DetallePedidoResponse {
    private Long id;
    private String productoNombre;
    private String opcionNombre;
    private String opcionValor;
    private Integer cantidad;
    private BigDecimal precioUnitario;
    private BigDecimal subtotal;
}
