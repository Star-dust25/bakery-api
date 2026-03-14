package com.postres.postres_tienda.service;

import com.postres.postres_tienda.dto.response.InventarioResponse;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.exception.StockInsuficienteException;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.model.Inventario;
import com.postres.postres_tienda.model.Producto;
import com.postres.postres_tienda.repository.InventarioRepository;
import com.postres.postres_tienda.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventarioService {

    private final InventarioRepository inventarioRepository;
    private final ProductoRepository productoRepository;

    // Metodo para crear nuevo inventario
    @Transactional
    public InventarioResponse crear(Long idProducto, String nombreOpcion, String valorOpcion,
            BigDecimal precioAdicional, Integer stock) {
        // Validar que el producto existe
        Producto producto = productoRepository.findById(idProducto)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto no encontrado con ID: " + idProducto));

        // Validar que no exista ya esta variante
        List<Inventario> existentes = inventarioRepository.findByProductoId(idProducto);
        boolean existe = existentes.stream()
                .anyMatch(inv -> inv.getNombreOpcion().equals(nombreOpcion) &&
                        inv.getValorOpcion().equals(valorOpcion));

        if (existe) {
            throw new SolicitudIncorrectaException(
                    "Ya existe una variante con opción: " + nombreOpcion + " - " + valorOpcion);
        }

        Inventario inventario = new Inventario();
        inventario.setProducto(producto);
        inventario.setNombreOpcion(nombreOpcion);
        inventario.setValorOpcion(valorOpcion);
        inventario.setPrecioAdicional(precioAdicional != null ? precioAdicional : BigDecimal.ZERO);
        inventario.setStock(stock != null ? stock : 0);

        Inventario saved = inventarioRepository.save(inventario);
        return convertirAResponse(saved);
    }

    // Metodo para actualizar inventario existente
    @Transactional
    public InventarioResponse actualizar(Long id, String nombreOpcion, String valorOpcion, BigDecimal precioAdicional,
            Integer stock) {
        Inventario inventario = inventarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Inventario no encontrado con ID: " + id));

        // Validar que no exista otra variante con el mismo nombre y valor
        List<Inventario> existentes = inventarioRepository.findByProductoId(inventario.getProducto().getId());
        boolean existe = existentes.stream()
                .anyMatch(inv -> !inv.getId().equals(id) &&
                        inv.getNombreOpcion().equals(nombreOpcion) &&
                        inv.getValorOpcion().equals(valorOpcion));

        if (existe) {
            throw new SolicitudIncorrectaException(
                    "Ya existe una variante con opción: " + nombreOpcion + " - " + valorOpcion);
        }

        inventario.setNombreOpcion(nombreOpcion);
        inventario.setValorOpcion(valorOpcion);
        inventario.setPrecioAdicional(precioAdicional != null ? precioAdicional : BigDecimal.ZERO);
        inventario.setStock(stock != null ? stock : 0);

        Inventario updated = inventarioRepository.save(inventario);
        return convertirAResponse(updated);
    }

    // Metodo para eliminar inventario existente
    @Transactional
    public void eliminar(Long id) {
        Inventario inventario = inventarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Inventario no encontrado con ID: " + id));

        // Verificar que no tenga pedidos asociados
        if (inventario.getDetallesPedido() != null && !inventario.getDetallesPedido().isEmpty()) {
            throw new SolicitudIncorrectaException(
                    "No se puede eliminar este inventario porque tiene pedidos asociados");
        }

        inventarioRepository.delete(inventario);
    }

    // Metodo para buscar inventario por ID
    @Transactional(readOnly = true)
    public InventarioResponse buscarPorId(Long id) {
        Inventario inventario = inventarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Inventario no encontrado con ID: " + id));
        return convertirAResponse(inventario);
    }

    // Metodo para buscar inventario por producto
    @Transactional(readOnly = true)
    public List<InventarioResponse> buscarPorProducto(Long idProducto) {
        // Verificar que el producto existe
        productoRepository.findById(idProducto)
                .orElseThrow(() -> new RecursoNoEncontradoException("Producto no encontrado con ID: " + idProducto));

        List<Inventario> inventarios = inventarioRepository.findByProductoId(idProducto);
        return inventarios.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para buscar inventario con stock bajo
    @Transactional(readOnly = true)
    public List<InventarioResponse> buscarBajoStock(Integer minimo) {
        List<Inventario> inventarios = inventarioRepository.findInventariosConStockBajo();
        return inventarios.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para buscar inventario sin stock
    @Transactional(readOnly = true)
    public List<InventarioResponse> buscarSinStock() {
        List<Inventario> inventarios = inventarioRepository.findByStock(0);
        return inventarios.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para buscar todos los inventarios
    @Transactional(readOnly = true)
    public List<InventarioResponse> buscarTodos() {
        List<Inventario> inventarios = inventarioRepository.findAll();
        return inventarios.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para agregar stock
    @Transactional
    public InventarioResponse agregarStock(Long id, Integer cantidad) {
        if (cantidad <= 0) {
            throw new SolicitudIncorrectaException("La cantidad debe ser mayor a 0");
        }

        Inventario inventario = inventarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Inventario no encontrado con ID: " + id));

        inventario.setStock(inventario.getStock() + cantidad);
        Inventario updated = inventarioRepository.save(inventario);
        return convertirAResponse(updated);
    }

    // Metodo para reducir stock
    @Transactional
    public InventarioResponse reducirStock(Long id, Integer cantidad) {
        if (cantidad <= 0) {
            throw new SolicitudIncorrectaException("La cantidad debe ser mayor a 0");
        }

        Inventario inventario = inventarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Inventario no encontrado con ID: " + id));

        if (inventario.getStock() < cantidad) {
            throw new StockInsuficienteException("Stock insuficiente. Disponible: " + inventario.getStock() +
                    ", solicitado: " + cantidad);
        }

        inventario.setStock(inventario.getStock() - cantidad);
        Inventario updated = inventarioRepository.save(inventario);
        return convertirAResponse(updated);
    }

    // Metodo para establecer stock
    @Transactional
    public InventarioResponse establecerStock(Long id, Integer cantidad) {
        if (cantidad < 0) {
            throw new SolicitudIncorrectaException("La cantidad no puede ser negativa");
        }

        Inventario inventario = inventarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Inventario no encontrado con ID: " + id));

        inventario.setStock(cantidad);
        Inventario updated = inventarioRepository.save(inventario);
        return convertirAResponse(updated);
    }

    // Metodo para verificar disponibilidad de stock
    @Transactional(readOnly = true)
    public boolean verificarDisponibilidad(Long id, Integer cantidad) {
        Inventario inventario = inventarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Inventario no encontrado con ID: " + id));

        return inventario.getStock() >= cantidad;
    }

    // Mapeo de Inventario a InventarioResponse

    private InventarioResponse convertirAResponse(Inventario inventario) {
        InventarioResponse response = new InventarioResponse();
        response.setId(inventario.getId());
        response.setProductoId(inventario.getProducto().getId());
        response.setProductoNombre(inventario.getProducto().getNombre());
        response.setNombreOpcion(inventario.getNombreOpcion());
        response.setValorOpcion(inventario.getValorOpcion());
        response.setPrecioAdicional(inventario.getPrecioAdicional());
        response.setStock(inventario.getStock());

        return response;
    }
}
