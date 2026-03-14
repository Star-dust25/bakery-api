package com.postres.postres_tienda.service;

import com.postres.postres_tienda.dto.request.FavoritoRequest;
import com.postres.postres_tienda.dto.response.FavoritoResponse;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.model.Cliente;
import com.postres.postres_tienda.model.Favorito;
import com.postres.postres_tienda.model.Producto;
import com.postres.postres_tienda.repository.ClienteRepository;
import com.postres.postres_tienda.repository.FavoritoRepository;
import com.postres.postres_tienda.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FavoritoService {

    private final FavoritoRepository favoritoRepository;
    private final ClienteRepository clienteRepository;
    private final ProductoRepository productoRepository;

    // Método para obtener los favoritos de un cliente
    @Transactional(readOnly = true)
    public List<FavoritoResponse> obtenerFavoritosPorCliente(Long clienteId) {
        if (!clienteRepository.existsById(clienteId)) {
            throw new RecursoNoEncontradoException("Cliente", clienteId);
        }

        return favoritoRepository.findByClienteIdWithProducto(clienteId)
                .stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para agregar un producto a favoritos
    @Transactional
    public FavoritoResponse agregarFavorito(FavoritoRequest request) {
        // Validar que el cliente existe
        Cliente cliente = clienteRepository.findById(request.getClienteId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente", request.getClienteId()));

        // Validar que el producto existe
        Producto producto = productoRepository.findById(request.getProductoId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto", request.getProductoId()));

        // Verificar que no esté ya en favoritos
        if (favoritoRepository.existsByClienteIdAndProductoId(request.getClienteId(), request.getProductoId())) {
            throw new SolicitudIncorrectaException("Este producto ya está en tus favoritos");
        }

        // Crear el favorito
        Favorito favorito = new Favorito();
        favorito.setCliente(cliente);
        favorito.setProducto(producto);

        Favorito favoritoGuardado = favoritoRepository.save(favorito);
        return convertirAResponse(favoritoGuardado);
    }

    // Metodo para eliminar un producto de favoritos
    @Transactional
    public void eliminarFavorito(Long clienteId, Long productoId) {
        if (!favoritoRepository.existsByClienteIdAndProductoId(clienteId, productoId)) {
            throw new RecursoNoEncontradoException("Este producto no está en tus favoritos");
        }

        favoritoRepository.deleteByClienteIdAndProductoId(clienteId, productoId);
    }

    // Verificar si un producto es favorito de un cliente
    @Transactional(readOnly = true)
    public boolean esFavorito(Long clienteId, Long productoId) {
        return favoritoRepository.existsByClienteIdAndProductoId(clienteId, productoId);
    }

    // Contar favoritos de un cliente
    @Transactional(readOnly = true)
    public long contarFavoritos(Long clienteId) {
        return favoritoRepository.countByClienteId(clienteId);
    }

    // Mapeo de Favorito a FavoritoResponse
    private FavoritoResponse convertirAResponse(Favorito favorito) {
        Producto producto = favorito.getProducto();

        return FavoritoResponse.builder()
                .id(favorito.getId())
                .clienteId(favorito.getCliente().getId())
                .producto(FavoritoResponse.ProductoResumenResponse.builder()
                        .id(producto.getId())
                        .nombre(producto.getNombre())
                        .descripcion(producto.getDescripcion())
                        .precio(producto.getPrecioBase())
                        .slug(producto.getSlug())
                        .disponible(producto.getDisponible())
                        .imagenPrincipal(
                                producto.getImagenes().isEmpty() ? null : producto.getImagenes().get(0).getUrlImagen())
                        .imagenes(producto.getImagenes().stream()
                                .map(img -> img.getUrlImagen())
                                .collect(Collectors.toList()))
                        .categoria(FavoritoResponse.CategoriaResumenResponse.builder()
                                .id(producto.getCategoria().getId())
                                .nombre(producto.getCategoria().getNombre())
                                .build())
                        .build())
                .fechaAgregado(favorito.getFechaAgregado())
                .build();
    }
}
