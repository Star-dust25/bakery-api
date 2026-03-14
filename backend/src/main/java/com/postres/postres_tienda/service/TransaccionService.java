package com.postres.postres_tienda.service;

import com.postres.postres_tienda.dto.response.TransaccionResponse;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.model.Pedido;
import com.postres.postres_tienda.model.Transaccion;
import com.postres.postres_tienda.model.enums.EstadoPedido;
import com.postres.postres_tienda.model.enums.EstadoTransaccion;
import com.postres.postres_tienda.model.enums.MetodoPago;
import com.postres.postres_tienda.repository.PedidoRepository;
import com.postres.postres_tienda.repository.TransaccionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransaccionService {

    private final TransaccionRepository transaccionRepository;
    private final PedidoRepository pedidoRepository;

    // Metodo para crear una nueva transacción
    @Transactional
    public TransaccionResponse crear(Long idPedido, MetodoPago metodoPago, BigDecimal monto) {
        // 1. Buscar pedido
        Pedido pedido = pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pedido no encontrado con ID: " + idPedido));

        // 2. Validar estado del pedido
        if (pedido.getEstado() == EstadoPedido.CANCELADO) {
            throw new SolicitudIncorrectaException("No se puede procesar un pago para un pedido cancelado");
        }

        // 3. Validar que el monto coincida con el total del pedido
        if (monto.compareTo(pedido.getMontoTotal()) != 0) {
            throw new SolicitudIncorrectaException("El monto de la transacción no coincide con el total del pedido");
        }

        // 4. Verificar si ya existe una transacción exitosa para este pedido
        List<Transaccion> transaccionesExitosas = transaccionRepository.findByEstado(EstadoTransaccion.CONFIRMADO);
        for (Transaccion t : transaccionesExitosas) {
            if (t.getPedido().getId().equals(idPedido)) {
                throw new SolicitudIncorrectaException("Este pedido ya tiene una transacción completada");
            }
        }

        // 5. Crear transacción
        Transaccion transaccion = new Transaccion();
        transaccion.setPedido(pedido);
        transaccion.setMetodoPago(metodoPago);
        transaccion.setMonto(monto);
        transaccion.setEstado(EstadoTransaccion.PENDIENTE);
        transaccion.setCodigoReferencia(generateCodigoReferencia());

        Transaccion saved = transaccionRepository.save(transaccion);
        return convertirAResponse(saved);
    }

    // Metodo para confirmar el pago de una transacción
    @Transactional
    public TransaccionResponse confirmarPago(Long id) {
        Transaccion transaccion = transaccionRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Transacción no encontrada con ID: " + id));

        if (transaccion.getEstado() == EstadoTransaccion.CONFIRMADO) {
            throw new SolicitudIncorrectaException("Esta transacción ya fue completada");
        }

        if (transaccion.getEstado() == EstadoTransaccion.RECHAZADO) {
            throw new SolicitudIncorrectaException("No se puede confirmar una transacción rechazada");
        }

        // Confirmar transacción
        transaccion.setEstado(EstadoTransaccion.CONFIRMADO);

        // Actualizar estado del pedido
        Pedido pedido = transaccion.getPedido();
        pedido.setEstado(EstadoPedido.CONFIRMADO);
        pedidoRepository.save(pedido);

        Transaccion updated = transaccionRepository.save(transaccion);
        return convertirAResponse(updated);
    }

    // Metodo para rechazar el pago de una transacción
    @Transactional
    public TransaccionResponse rechazarPago(Long id) {
        Transaccion transaccion = transaccionRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Transacción no encontrada con ID: " + id));

        if (transaccion.getEstado() == EstadoTransaccion.CONFIRMADO) {
            throw new SolicitudIncorrectaException("No se puede rechazar una transacción completada");
        }

        if (transaccion.getEstado() == EstadoTransaccion.RECHAZADO) {
            throw new SolicitudIncorrectaException("Esta transacción ya fue rechazada");
        }

        // Rechazar transacción
        transaccion.setEstado(EstadoTransaccion.RECHAZADO);

        Transaccion updated = transaccionRepository.save(transaccion);
        return convertirAResponse(updated);
    }

    // Metodo para buscar una transacción por ID

    @Transactional(readOnly = true)
    public TransaccionResponse buscarPorId(Long id) {
        Transaccion transaccion = transaccionRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Transacción no encontrada con ID: " + id));
        return convertirAResponse(transaccion);
    }

    // Metodo para buscar transacciones por ID de pedido
    @Transactional(readOnly = true)
    public List<TransaccionResponse> buscarPorPedido(Long idPedido) {
        // Verificar que el pedido existe
        pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pedido no encontrado con ID: " + idPedido));

        List<Transaccion> transacciones = transaccionRepository.findAll().stream()
                .filter(t -> t.getPedido().getId().equals(idPedido))
                .collect(Collectors.toList());
        return transacciones.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para buscar transacciones por estado
    @Transactional(readOnly = true)
    public List<TransaccionResponse> buscarPorEstado(EstadoTransaccion estado) {
        List<Transaccion> transacciones = transaccionRepository.findByEstado(estado);
        return transacciones.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para buscar todas las transacciones
    @Transactional(readOnly = true)
    public List<TransaccionResponse> buscarTodas() {
        List<Transaccion> transacciones = transaccionRepository.findAll();
        return transacciones.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para calcular el total de ventas
    @Transactional(readOnly = true)
    public BigDecimal calcularTotalVentas() {
        List<Transaccion> confirmadas = transaccionRepository.findByEstado(EstadoTransaccion.CONFIRMADO);
        return confirmadas.stream()
                .map(Transaccion::getMonto)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    // Metodo para generar un código de referencia único
    private String generateCodigoReferencia() {
        return "TRX-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
    }

    // Método auxiliar para convertir entidad Transaccion a DTO TransaccionResponse

    private TransaccionResponse convertirAResponse(Transaccion transaccion) {
        TransaccionResponse response = new TransaccionResponse();
        response.setId(transaccion.getId());
        response.setPedidoId(transaccion.getPedido().getId());
        response.setPedidoCodigo(transaccion.getPedido().getCodigo());
        response.setMetodoPago(transaccion.getMetodoPago());
        response.setMonto(transaccion.getMonto());
        response.setFechaTransaccion(transaccion.getFechaTransaccion());
        response.setEstado(transaccion.getEstado());
        response.setDetalles(transaccion.getCodigoReferencia());
        return response;
    }
}
