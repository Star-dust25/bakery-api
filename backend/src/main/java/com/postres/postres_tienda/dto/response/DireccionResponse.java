package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

// DTO para respuestas de dirección
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DireccionResponse {
    private Long id;
    private String calle;
    private String zonaReparto;
    private String referencia;
    private String telContacto;
    private BigDecimal latitud;
    private BigDecimal longitud;
    private Boolean esPredeterminada;
}
