package com.postres.postres_tienda.dto.response;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

// DTO para respuestas de categoría
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CategoriaResponse {
    private Long id;
    private String nombre;
    private String descripcion;
    private String imagenUrl;
    private Integer cantidadProductos; // Cantidad de productos en esta categoría
    private Long categoriaPadreId; // ID de la categoría padre si existe
    private String categoriaPadreNombre; // Nombre de la categoría padre
    private List<CategoriaResponse> subcategorias; // Lista de subcategorías
}
