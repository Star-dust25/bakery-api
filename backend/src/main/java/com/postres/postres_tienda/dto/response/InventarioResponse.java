package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

// DTO para respuestas de inventario
@Data
@NoArgsConstructor
@AllArgsConstructor
public class InventarioResponse {
    private Long id;
    private Long productoId;
    private String productoNombre;
    private String nombreOpcion;
    private String valorOpcion;
    private Integer stock;
    private BigDecimal precioAdicional;
}
