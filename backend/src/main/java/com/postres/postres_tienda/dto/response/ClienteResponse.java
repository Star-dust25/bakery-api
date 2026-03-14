package com.postres.postres_tienda.dto.response;

import com.postres.postres_tienda.model.enums.EstadoFechaNacimiento;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

// DTO para respuestas de cliente
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ClienteResponse {
    private Long id;
    private String email;
    private String nombreUsuario;
    private LocalDate fechaRegistro;
    private LocalDate fechaNacimiento;
    private EstadoFechaNacimiento estadoFechaNacimiento;
    private Boolean emailVerificado;
    private String fotoPerfilUrl;
}
