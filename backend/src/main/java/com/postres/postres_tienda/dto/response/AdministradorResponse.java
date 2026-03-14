package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// DTO de respuesta para un administrador
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdministradorResponse {
    private Long id;
    private String nombre;
    private String apellido;
    private String email;
    private String telefono;
    private String dni;
    private Integer nivelAcceso;
}
