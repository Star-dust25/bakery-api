package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

// DTO para respuestas de vendedor
@Data
@NoArgsConstructor
@AllArgsConstructor
public class VendedorResponse {
    private Long id;
    private String nombre;
    private String apellido;
    private String email;
    private String telefono;
    private String turno;
    private LocalDate fechaInicio;
    private Boolean activo;
    private String observaciones;
}
