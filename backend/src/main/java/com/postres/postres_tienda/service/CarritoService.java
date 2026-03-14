package com.postres.postres_tienda.service;

import com.postres.postres_tienda.dto.request.CarritoRequest;
import com.postres.postres_tienda.dto.response.CarritoResponse;
import com.postres.postres_tienda.dto.response.CarritoResumenResponse;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.exception.StockInsuficienteException;
import com.postres.postres_tienda.model.Carrito;
import com.postres.postres_tienda.model.Cliente;
import com.postres.postres_tienda.model.Inventario;
import com.postres.postres_tienda.repository.CarritoRepository;
import com.postres.postres_tienda.repository.ClienteRepository;
import com.postres.postres_tienda.repository.InventarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CarritoService {

    private final CarritoRepository carritoRepository;
    private final ClienteRepository clienteRepository;
    private final InventarioRepository inventarioRepository;

    // Método para obtener carrito por cliente
    @Transactional(readOnly = true)
    public List<CarritoResponse> obtenerCarritoPorCliente(Long clienteId) {
        if (!clienteRepository.existsById(clienteId)) {
            throw new RecursoNoEncontradoException("Cliente", clienteId);
        }

        return carritoRepository.findByClienteIdWithDetails(clienteId)
                .stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Método para obtener resumen del carrito
    @Transactional(readOnly = true)
    public CarritoResumenResponse obtenerResumenCarrito(Long clienteId) {
        List<CarritoResponse> items = obtenerCarritoPorCliente(clienteId);

        BigDecimal subtotal = items.stream()
                .map(CarritoResponse::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Integer totalItems = items.stream()
                .mapToInt(CarritoResponse::getCantidad)
                .sum();

        return CarritoResumenResponse.builder()
                .clienteId(clienteId)
                .items(items)
                .totalItems(totalItems)
                .subtotal(subtotal)
                .descuento(BigDecimal.ZERO)
                .envio(BigDecimal.ZERO)
                .total(subtotal)
                .build();
    }

    // Método para agregar item al carrito
    @Transactional
    public CarritoResponse agregarAlCarrito(CarritoRequest request) {
        // Validar cliente
        Cliente cliente = clienteRepository.findById(request.getClienteId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente", request.getClienteId()));

        // Validar inventario
        Inventario inventario = inventarioRepository.findById(request.getInventarioId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Inventario", request.getInventarioId()));

        // Verificar stock disponible
        if (inventario.getStock() < request.getCantidad()) {
            throw new StockInsuficienteException(
                    "Stock insuficiente. Disponible: " + inventario.getStock() +
                            ", Solicitado: " + request.getCantidad());
        }

        // Verificar si ya existe en el carrito
        Carrito carrito = carritoRepository
                .findByClienteIdAndInventarioId(request.getClienteId(), request.getInventarioId())
                .orElse(null);

        if (carrito != null) {
            // Actualizar cantidad
            int nuevaCantidad = carrito.getCantidad() + request.getCantidad();

            if (inventario.getStock() < nuevaCantidad) {
                throw new StockInsuficienteException(
                        "Stock insuficiente para esta cantidad. Disponible: " + inventario.getStock() +
                                ", En carrito: " + carrito.getCantidad() +
                                ", Solicitado: " + request.getCantidad());
            }

            carrito.setCantidad(nuevaCantidad);
        } else {
            // Crear nuevo item
            carrito = new Carrito();
            carrito.setCliente(cliente);
            carrito.setInventario(inventario);
            carrito.setCantidad(request.getCantidad());
            carrito.setPrecioUnitario(inventario.getProducto().getPrecioBase());
        }

        Carrito carritoGuardado = carritoRepository.save(carrito);
        return convertirAResponse(carritoGuardado);
    }

    // Método para actualizar cantidad de un item en el carrito
    @Transactional
    public CarritoResponse actualizarCantidad(Long clienteId, Long inventarioId, Integer nuevaCantidad) {
        Carrito carrito = carritoRepository.findByClienteIdAndInventarioId(clienteId, inventarioId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Item no encontrado en el carrito"));

        if (nuevaCantidad < 1) {
            throw new SolicitudIncorrectaException("La cantidad debe ser al menos 1");
        }

        // Verificar stock
        if (carrito.getInventario().getStock() < nuevaCantidad) {
            throw new StockInsuficienteException(
                    "Stock insuficiente. Disponible: " + carrito.getInventario().getStock());
        }

        carrito.setCantidad(nuevaCantidad);
        Carrito carritoActualizado = carritoRepository.save(carrito);
        return convertirAResponse(carritoActualizado);
    }

    // Método para eliminar item del carrito
    @Transactional
    public void eliminarDelCarrito(Long clienteId, Long inventarioId) {
        if (!carritoRepository.existsByClienteIdAndInventarioId(clienteId, inventarioId)) {
            throw new RecursoNoEncontradoException("Item no encontrado en el carrito");
        }

        carritoRepository.deleteByClienteIdAndInventarioId(clienteId, inventarioId);
    }

    // Método para vaciar el carrito
    @Transactional
    public void vaciarCarrito(Long clienteId) {
        carritoRepository.deleteAllByClienteId(clienteId);
    }

    // Método para contar items en el carrito
    @Transactional(readOnly = true)
    public long contarItems(Long clienteId) {
        return carritoRepository.countByClienteId(clienteId);
    }

    // Mapeo de entidad a DTO
    private CarritoResponse convertirAResponse(Carrito carrito) {
        Inventario inventario = carrito.getInventario();

        return CarritoResponse.builder()
                .id(carrito.getId())
                .clienteId(carrito.getCliente().getId())
                .inventario(CarritoResponse.InventarioResumenResponse.builder()
                        .id(inventario.getId())
                        .producto(CarritoResponse.ProductoResumenResponse.builder()
                                .id(inventario.getProducto().getId())
                                .nombre(inventario.getProducto().getNombre())
                                .slug(inventario.getProducto().getSlug())
                                .imagenPrincipal(inventario.getProducto().getImagenes().isEmpty() ? null
                                        : inventario.getProducto().getImagenes().get(0).getUrlImagen())
                                .imagenes(inventario.getProducto().getImagenes().stream()
                                        .map(img -> img.getUrlImagen())
                                        .collect(Collectors.toList()))
                                .build())
                        .nombreOpcion(inventario.getNombreOpcion())
                        .valorOpcion(inventario.getValorOpcion())
                        .stock(inventario.getStock())
                        .disponible(inventario.getStock() > 0)
                        .build())
                .cantidad(carrito.getCantidad())
                .precioUnitario(carrito.getPrecioUnitario())
                .subtotal(carrito.calcularSubtotal())
                .fechaAgregado(carrito.getFechaAgregado())
                .fechaActualizado(carrito.getFechaActualizado())
                .build();
    }
}
