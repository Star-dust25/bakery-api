package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

// DTO para respuestas de imagen
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ImagenResponse {
    private Long id;
    private String urlImagen;
    private String textoAlternativo;
    private String descripcion;
    private Boolean esPrincipal;
    private Integer orden;
}
