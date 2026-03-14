package com.postres.postres_tienda.dto.request;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

// DTO para solicitudes de producto
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductoRequest {

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 100, message = "El nombre no puede exceder 100 caracteres")
    private String nombre;

    @Size(max = 500, message = "La descripción no puede exceder 500 caracteres")
    private String descripcion;

    @NotNull(message = "El precio es obligatorio")
    @DecimalMin(value = "0.0", inclusive = false, message = "El precio debe ser mayor a 0")
    @Digits(integer = 8, fraction = 2, message = "Formato de precio inválido")
    private BigDecimal precio;

    @NotBlank(message = "El slug es obligatorio")
    @Size(max = 150, message = "El slug no puede exceder 150 caracteres")
    @Pattern(regexp = "^[a-z0-9-]+$", message = "El slug solo puede contener letras minúsculas, números y guiones")
    private String slug;

    @Size(max = 255, message = "La URL de la imagen no puede exceder 255 caracteres")
    private String imagenUrl;

    @NotNull(message = "El ID de categoría es obligatorio")
    private Long categoriaId;

    private Boolean disponible = true;

    private Boolean esDestacado = false;
}
