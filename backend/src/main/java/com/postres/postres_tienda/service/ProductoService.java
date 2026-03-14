package com.postres.postres_tienda.service;

import com.postres.postres_tienda.dto.request.ProductoRequest;
import com.postres.postres_tienda.dto.response.CategoriaResponse;
import com.postres.postres_tienda.dto.response.ImagenResponse;
import com.postres.postres_tienda.dto.response.InventarioResponse;
import com.postres.postres_tienda.dto.response.ProductoResponse;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.model.Categoria;
import com.postres.postres_tienda.model.Producto;
import com.postres.postres_tienda.repository.CategoriaRepository;
import com.postres.postres_tienda.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductoService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;

    // Metodo para obtener todos los productos
    public List<ProductoResponse> buscarTodos() {
        return productoRepository.findAll().stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Obtener productos disponibles
    public List<ProductoResponse> buscarDisponibles() {
        return productoRepository.findByDisponibleTrue().stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Obtener productos destacados
    public List<ProductoResponse> buscarDestacados() {
        return productoRepository.findByDestacadoTrue().stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Obtener producto por ID
    public ProductoResponse buscarPorId(Long id) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto", id));
        return convertirAResponse(producto);
    }

    // Obtener producto por slug
    public ProductoResponse buscarPorSlug(String slug) {
        Producto producto = productoRepository.findBySlug(slug)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto", "slug", slug));
        return convertirAResponse(producto);
    }

    // Buscar productos por nombre (búsqueda parcial)
    public List<ProductoResponse> buscarPorNombre(String nombre) {
        return productoRepository.searchByNombre(nombre).stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Buscar productos por categoría (incluye subcategorías)
    public List<ProductoResponse> buscarPorCategoria(Long categoriaId) {
        if (!categoriaRepository.existsById(categoriaId)) {
            throw new RecursoNoEncontradoException("Categoría", categoriaId);
        }
        return productoRepository.findByCategoriaIdIncludingSubcategorias(categoriaId).stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Crear nuevo producto
    @Transactional
    public ProductoResponse crear(ProductoRequest request) {
        // Validar que no exista el slug
        if (productoRepository.existsBySlug(request.getSlug())) {
            throw new SolicitudIncorrectaException("Ya existe un producto con el slug: " + request.getSlug());
        }

        // Obtener categoría
        Categoria categoria = categoriaRepository.findById(request.getCategoriaId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Categoría", request.getCategoriaId()));

        // Crear producto
        Producto producto = new Producto();
        producto.setNombre(request.getNombre());
        producto.setDescripcion(request.getDescripcion());
        producto.setPrecioBase(request.getPrecio());
        producto.setSlug(request.getSlug());
        producto.setDisponible(request.getDisponible() != null ? request.getDisponible() : true);
        producto.setDestacado(request.getEsDestacado() != null ? request.getEsDestacado() : false);
        producto.setCategoria(categoria);

        Producto saved = productoRepository.save(producto);
        return convertirAResponse(saved);
    }

    // Actualizar producto
    @Transactional
    public ProductoResponse actualizar(Long id, ProductoRequest request) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto", id));

        // Validar slug único (si cambió)
        if (!producto.getSlug().equals(request.getSlug()) &&
                productoRepository.existsBySlug(request.getSlug())) {
            throw new SolicitudIncorrectaException("Ya existe un producto con el slug: " + request.getSlug());
        }

        // Obtener categoría si cambió
        if (!producto.getCategoria().getId().equals(request.getCategoriaId())) {
            Categoria categoria = categoriaRepository.findById(request.getCategoriaId())
                    .orElseThrow(() -> new RecursoNoEncontradoException("Categoría", request.getCategoriaId()));
            producto.setCategoria(categoria);
        }

        // Actualizar campos
        producto.setNombre(request.getNombre());
        producto.setDescripcion(request.getDescripcion());
        producto.setPrecioBase(request.getPrecio());
        producto.setSlug(request.getSlug());
        producto.setDisponible(request.getDisponible());
        producto.setDestacado(request.getEsDestacado());

        Producto updated = productoRepository.save(producto);
        return convertirAResponse(updated);
    }

    // Eliminar producto
    @Transactional
    public void eliminar(Long id) {
        Producto producto = productoRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto", id));
        producto.setDisponible(false);
        productoRepository.save(producto);
    }

    private ProductoResponse convertirAResponse(Producto producto) {
        ProductoResponse response = new ProductoResponse();
        response.setId(producto.getId());
        response.setNombre(producto.getNombre());
        response.setDescripcion(producto.getDescripcion());
        response.setAlergenos(producto.getAlergenos());
        response.setPrecioBase(producto.getPrecioBase());
        response.setSlug(producto.getSlug());
        response.setDisponible(producto.getDisponible());
        response.setDestacado(producto.getDestacado());
        response.setEsDeTemporada(producto.getEsDeTemporada());
        response.setTiempoPreparacionHoras(producto.getTiempoPreparacionHoras());
        response.setFechaCreacion(null); // Omitido para simplificar

        // Mapear categoría
        if (producto.getCategoria() != null) {
            CategoriaResponse categoriaResponse = new CategoriaResponse();
            categoriaResponse.setId(producto.getCategoria().getId());
            categoriaResponse.setNombre(producto.getCategoria().getNombre());
            categoriaResponse.setDescripcion(producto.getCategoria().getDescripcion());
            categoriaResponse.setImagenUrl(producto.getCategoria().getImagenUrl());

            // Agregar información de categoría padre si existe
            if (producto.getCategoria().getCategoriaPadre() != null) {
                categoriaResponse.setCategoriaPadreId(producto.getCategoria().getCategoriaPadre().getId());
                categoriaResponse.setCategoriaPadreNombre(producto.getCategoria().getCategoriaPadre().getNombre());
            }

            response.setCategoria(categoriaResponse);
        }

        // Mapear imágenes
        if (producto.getImagenes() != null) {
            List<ImagenResponse> imagenes = producto.getImagenes().stream()
                    .map(imagen -> {
                        ImagenResponse imgResponse = new ImagenResponse();
                        imgResponse.setId(imagen.getId());
                        imgResponse.setUrlImagen(imagen.getUrlImagen());
                        imgResponse.setTextoAlternativo(imagen.getTextoAlternativo());
                        imgResponse.setDescripcion(imagen.getDescripcion());
                        imgResponse.setEsPrincipal(imagen.getEsPrincipal());
                        imgResponse.setOrden(imagen.getOrden());
                        return imgResponse;
                    })
                    .collect(Collectors.toList());
            response.setImagenes(imagenes);

            // Establecer imagen principal
            producto.getImagenes().stream()
                    .filter(img -> img.getEsPrincipal() != null && img.getEsPrincipal())
                    .findFirst()
                    .ifPresent(img -> response.setImagenPrincipal(img.getUrlImagen()));
        }

        // Mapear inventarios
        if (producto.getInventarios() != null) {
            List<InventarioResponse> inventarios = producto.getInventarios().stream()
                    .map(inv -> {
                        InventarioResponse invResponse = new InventarioResponse();
                        invResponse.setId(inv.getId());
                        invResponse.setNombreOpcion(inv.getNombreOpcion());
                        invResponse.setValorOpcion(inv.getValorOpcion());
                        invResponse.setPrecioAdicional(inv.getPrecioAdicional());
                        invResponse.setStock(inv.getStock());
                        return invResponse;
                    })
                    .collect(Collectors.toList());
            response.setInventarios(inventarios);
        }

        return response;
    }
}
