package com.postres.postres_tienda.service;

import com.postres.postres_tienda.dto.response.CategoriaResponse;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.model.Categoria;
import com.postres.postres_tienda.repository.CategoriaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;

    // Metodo para obtener todas las categorías
    public List<CategoriaResponse> buscarTodas() {
        return categoriaRepository.findAll().stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para obtener solo las categorías padre (sin categoría padre)
    public List<CategoriaResponse> buscarCategoriasPadre() {
        return categoriaRepository.findAll().stream()
                .filter(cat -> cat.getCategoriaPadre() == null)
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para buscar categoría por ID
    public CategoriaResponse buscarPorId(Long id) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Categoría", id));
        return convertirAResponse(categoria);
    }

    // Metodo para buscar categoría por nombre
    public CategoriaResponse buscarPorNombre(String nombre) {
        Categoria categoria = categoriaRepository.findByNombre(nombre)
                .orElseThrow(() -> new RecursoNoEncontradoException("Categoría", "nombre", nombre));
        return convertirAResponse(categoria);
    }

    // Método auxiliar para convertir entidad Categoria a DTO CategoriaResponse

    private CategoriaResponse convertirAResponse(Categoria categoria) {
        CategoriaResponse response = new CategoriaResponse();
        response.setId(categoria.getId());
        response.setNombre(categoria.getNombre());
        response.setDescripcion(categoria.getDescripcion());
        response.setImagenUrl(categoria.getImagenUrl());
        response.setCantidadProductos(categoria.getProductos() != null ? categoria.getProductos().size() : 0);

        // Información de categoría padre
        if (categoria.getCategoriaPadre() != null) {
            response.setCategoriaPadreId(categoria.getCategoriaPadre().getId());
            response.setCategoriaPadreNombre(categoria.getCategoriaPadre().getNombre());
        }

        // Subcategorías (sin recursividad profunda para evitar loops)
        if (categoria.getSubcategorias() != null && !categoria.getSubcategorias().isEmpty()) {
            response.setSubcategorias(
                    categoria.getSubcategorias().stream()
                            .map(sub -> {
                                CategoriaResponse subResponse = new CategoriaResponse();
                                subResponse.setId(sub.getId());
                                subResponse.setNombre(sub.getNombre());
                                subResponse.setDescripcion(sub.getDescripcion());
                                subResponse.setImagenUrl(sub.getImagenUrl());
                                subResponse.setCantidadProductos(
                                        sub.getProductos() != null ? sub.getProductos().size() : 0);
                                subResponse.setCategoriaPadreId(categoria.getId());
                                subResponse.setCategoriaPadreNombre(categoria.getNombre());
                                return subResponse;
                            })
                            .collect(Collectors.toList()));
        }

        return response;
    }
}
