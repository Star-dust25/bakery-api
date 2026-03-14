package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

// DTO para respuestas de producto
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ProductoResponse {
    private Long id;
    private String nombre;
    private String descripcion;
    private String alergenos;
    private BigDecimal precioBase;
    private String slug;
    private Boolean disponible;
    private Boolean destacado;
    private Boolean esDeTemporada;
    private Integer tiempoPreparacionHoras;
    private LocalDateTime fechaCreacion;
    private String imagenPrincipal;
    private CategoriaResponse categoria;
    private List<ImagenResponse> imagenes;
    private List<InventarioResponse> inventarios;
}
