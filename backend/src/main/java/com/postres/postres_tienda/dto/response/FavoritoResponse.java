package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

// DTO para respuestas de favorito
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FavoritoResponse {

    private Long id;
    private Long clienteId;
    private ProductoResumenResponse producto;
    private LocalDateTime fechaAgregado;

    // DTO para resumen de producto en respuestas de favorito
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductoResumenResponse {
        private Long id;
        private String nombre;
        private String descripcion;
        private java.math.BigDecimal precio;
        private String slug;
        private Boolean disponible;
        private String imagenPrincipal;
        private List<String> imagenes;
        private CategoriaResumenResponse categoria;
    }

    // DTO para resumen de categoría en respuestas de favorito
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoriaResumenResponse {
        private Long id;
        private String nombre;
    }
}
