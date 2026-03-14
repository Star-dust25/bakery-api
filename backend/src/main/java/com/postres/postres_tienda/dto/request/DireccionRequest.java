package com.postres.postres_tienda.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

// DTO para solicitudes de dirección
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DireccionRequest {

    @NotBlank(message = "La calle es obligatoria")
    private String calle;

    private String zonaReparto;

    private String referencia;

    @Pattern(regexp = "^9\\d{8}$", message = "El teléfono debe tener 9 dígitos y comenzar con 9")
    private String telContacto;

    private BigDecimal latitud;

    private BigDecimal longitud;

    private Boolean esPredeterminada = false;
}
