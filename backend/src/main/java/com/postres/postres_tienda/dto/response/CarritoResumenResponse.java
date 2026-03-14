package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

// DTO de resumen del carrito de compras
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CarritoResumenResponse {

    private Long clienteId;
    private List<CarritoResponse> items;
    private Integer totalItems;
    private BigDecimal subtotal;
    private BigDecimal descuento;
    private BigDecimal envio;
    private BigDecimal total;
}
