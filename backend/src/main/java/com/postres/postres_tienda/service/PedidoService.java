package com.postres.postres_tienda.service;

import com.postres.postres_tienda.dto.request.PedidoRequest;
import com.postres.postres_tienda.dto.response.PedidoResponse;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.model.*;
import com.postres.postres_tienda.model.enums.*;
import com.postres.postres_tienda.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PedidoService {

    private final PedidoRepository pedidoRepository;
    private final ClienteRepository clienteRepository;
    private final DireccionRepository direccionRepository;
    private final InventarioRepository inventarioRepository;
    private final DetallePedidoRepository detallePedidoRepository;
    private final FlujoCajaRepository flujoCajaRepository;
    private final MovimientoCajaRepository movimientoCajaRepository;
    private final TransaccionRepository transaccionRepository;
    private final AdministradorRepository administradorRepository;
    private final CarritoRepository carritoRepository;

    // Metodo para crear un nuevo pedido
    @Transactional
    public PedidoResponse crearPedido(PedidoRequest request) {
        // 1. Validar cliente
        Cliente cliente = clienteRepository.findById(request.getClienteId())
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente", request.getClienteId()));

        // 2. Validar tipo de entrega
        TipoEntrega tipoEntrega;
        try {
            tipoEntrega = TipoEntrega.valueOf(request.getTipoEntrega().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new SolicitudIncorrectaException("Tipo de entrega inválido: " + request.getTipoEntrega());
        }

        // 3. Crear/obtener dirección SOLO para DELIVERY
        Direccion direccion = null;
        BigDecimal costoEnvio = BigDecimal.ZERO;

        if (tipoEntrega == TipoEntrega.DELIVERY) {
            if (request.getDireccionEnvio() == null) {
                throw new SolicitudIncorrectaException("La dirección de envío es obligatoria para delivery");
            }

            // BUSCAR dirección existente en lugar de crear siempre una nueva
            List<Direccion> direccionesCliente = direccionRepository.findByClienteId(cliente.getId());

            // Buscar dirección que coincida exactamente
            direccion = direccionesCliente.stream()
                    .filter(d -> d.getCalle().equalsIgnoreCase(request.getDireccionEnvio().getCalle()) &&
                            d.getZonaReparto().equalsIgnoreCase(request.getDireccionEnvio().getZonaReparto()) &&
                            (d.getReferencia() != null
                                    && d.getReferencia().equalsIgnoreCase(request.getDireccionEnvio().getReferencia())))
                    .findFirst()
                    .orElse(null);

            // Si no existe, crear nueva dirección
            if (direccion == null) {
                direccion = new Direccion();
                direccion.setCliente(cliente);
                direccion.setCalle(request.getDireccionEnvio().getCalle());
                direccion.setZonaReparto(request.getDireccionEnvio().getZonaReparto());
                direccion.setReferencia(request.getDireccionEnvio().getReferencia());
                direccion.setLatitud(request.getDireccionEnvio().getLatitud());
                direccion.setLongitud(request.getDireccionEnvio().getLongitud());
                direccion.setTelContacto(null); // No guardar teléfono aquí
                direccion.setEsPredeterminada(false);
                direccion = direccionRepository.save(direccion);
            }

            // Calcular costo de envío basado en coordenadas
            if (request.getDireccionEnvio().getLatitud() != null && request.getDireccionEnvio().getLongitud() != null) {
                costoEnvio = calcularCostoEnvio(
                        request.getDireccionEnvio().getLatitud(),
                        request.getDireccionEnvio().getLongitud());
            } else {
                // Si no hay coordenadas, aplicar tarifa base
                costoEnvio = new BigDecimal("5.00");
            }
        }
        // Para RECOJO_TIENDA, direccion queda vacía y costo_envio en 0

        // 4. Calcular subtotal y validar inventarios
        BigDecimal subtotal = BigDecimal.ZERO;

        for (PedidoRequest.DetallePedidoRequest item : request.getItems()) {
            Inventario inventario = inventarioRepository.findById(item.getInventarioId())
                    .orElseThrow(() -> new RecursoNoEncontradoException("Inventario", item.getInventarioId()));

            // Validar stock disponible
            if (inventario.getStock() < item.getCantidad()) {
                throw new SolicitudIncorrectaException(
                        "Stock insuficiente para " + inventario.getProducto().getNombre() +
                                " (" + inventario.getNombreOpcion() + ": " + inventario.getValorOpcion() + ")");
            }

            // Calcular precio final del inventario
            BigDecimal precioFinal = inventario.getProducto().getPrecioBase()
                    .add(inventario.getPrecioAdicional() != null ? inventario.getPrecioAdicional() : BigDecimal.ZERO);

            BigDecimal precioItem = precioFinal.multiply(new BigDecimal(item.getCantidad()));
            subtotal = subtotal.add(precioItem);
        }

        // 5. Calcular monto total
        BigDecimal montoTotal = subtotal.add(costoEnvio);

        // 6. Crear el pedido
        Pedido pedido = new Pedido();
        pedido.setCodigo(generarCodigoPedido());
        pedido.setCliente(cliente);
        pedido.setDireccionEnvio(direccion);
        pedido.setTipoEntrega(tipoEntrega);
        pedido.setMetodoPago(request.getMetodoPago().toUpperCase());
        pedido.setCostoEnvio(costoEnvio);
        pedido.setSubtotal(subtotal);
        pedido.setMontoTotal(montoTotal);
        pedido.setDescuento(BigDecimal.ZERO);

        // Establecer anticipación de horas (0 si no se proporciona)
        pedido.setAnticipacionHoras(request.getAnticipacionHoras() != null ? request.getAnticipacionHoras() : 0);

        // Establecer notas especiales (vacío si no hay)
        pedido.setNotasEspeciales(request.getNotasEspeciales() != null ? request.getNotasEspeciales() : "");

        pedido.setEstado(EstadoPedido.PENDIENTE);
        pedido.setFechaCreacion(LocalDateTime.now());

        // Si hay anticipación mayor a 0, calcular fecha de entrega programada
        if (pedido.getAnticipacionHoras() > 0) {
            pedido.setFechaEntregaProgramada(LocalDateTime.now().plusHours(pedido.getAnticipacionHoras()));
        } else {
            // Para pedidos sin anticipación, programar para dentro de 2 horas (tiempo
            // estándar)
            pedido.setFechaEntregaProgramada(LocalDateTime.now().plusHours(2));
        }

        pedido = pedidoRepository.save(pedido);

        // 7. Crear detalles del pedido y actualizar inventarios
        for (PedidoRequest.DetallePedidoRequest item : request.getItems()) {
            Inventario inventario = inventarioRepository.findById(item.getInventarioId())
                    .orElseThrow(() -> new RecursoNoEncontradoException("Inventario", item.getInventarioId()));

            // Calcular precio final
            BigDecimal precioFinal = inventario.getProducto().getPrecioBase()
                    .add(inventario.getPrecioAdicional() != null ? inventario.getPrecioAdicional() : BigDecimal.ZERO);

            // Crear y guardar detalle del pedido
            DetallePedido detalle = new DetallePedido();
            detalle.setPedido(pedido);
            detalle.setInventario(inventario);
            detalle.setCantidad(item.getCantidad());
            detalle.setPrecioUnitarioFinal(precioFinal);
            detallePedidoRepository.save(detalle);

            // Actualizar stock
            inventario.setStock(inventario.getStock() - item.getCantidad());
            inventarioRepository.save(inventario);
        }

        // 8. Crear transacción y registrar en caja
        registrarTransaccionYMovimiento(pedido);

        // 9. Eliminar del carrito solo los items que se compraron
        for (PedidoRequest.DetallePedidoRequest item : request.getItems()) {
            carritoRepository.deleteByClienteIdAndInventarioId(cliente.getId(), item.getInventarioId());
        }

        return convertirAResponse(pedido);
    }

    // Metodo para registrar transacción y movimiento de caja
    private void registrarTransaccionYMovimiento(Pedido pedido) {
        // 1. CREAR TRANSACCIÓN (siempre, para todos los métodos de pago)
        Transaccion transaccion = new Transaccion();
        transaccion.setPedido(pedido);

        // Convertir string a enum MetodoPago
        MetodoPago metodoPagoEnum;
        try {
            metodoPagoEnum = MetodoPago.valueOf(pedido.getMetodoPago().toUpperCase());
        } catch (IllegalArgumentException e) {
            metodoPagoEnum = MetodoPago.EFECTIVO; // Por defecto
        }
        transaccion.setMetodoPago(metodoPagoEnum);
        transaccion.setMonto(pedido.getMontoTotal());
        transaccion.setFechaTransaccion(LocalDateTime.now());
        transaccion.setEstado(EstadoTransaccion.CONFIRMADO);

        // Generar código de referencia
        String codigoReferencia = generarCodigoReferencia(pedido.getMetodoPago());
        transaccion.setCodigoReferencia(codigoReferencia);

        transaccion = transaccionRepository.save(transaccion);

        // 2. OBTENER O CREAR FLUJO DE CAJA DEL DÍA
        FlujoCaja flujoCaja = obtenerOCrearFlujoCajaDiario();

        // 3. CREAR MOVIMIENTO DE CAJA (ingreso del pago)
        MovimientoCaja movimiento = new MovimientoCaja();
        movimiento.setFlujoCaja(flujoCaja);
        movimiento.setTransaccion(transaccion);
        movimiento.setTipo(TipoMovimiento.INGRESO);

        // Determinar método de movimiento según tipo de pago
        MetodoMovimiento metodoMovimiento = pedido.getMetodoPago().equals("EFECTIVO")
                ? MetodoMovimiento.EFECTIVO
                : MetodoMovimiento.DIGITAL;
        movimiento.setMetodo(metodoMovimiento);

        movimiento.setMonto(pedido.getMontoTotal());

        // Descripción detallada
        String descripcion = String.format("Pedido %s - %s - %s - Cliente: %s",
                pedido.getCodigo(),
                pedido.getTipoEntrega(),
                pedido.getMetodoPago(),
                pedido.getCliente().getNombreUsuario());
        movimiento.setDescripcion(descripcion);
        movimiento.setFechaMovimiento(LocalDateTime.now());

        movimientoCajaRepository.save(movimiento);

        // 4. ACTUALIZAR MONTO DE CIERRE DEL FLUJO DE CAJA
        BigDecimal montoActual = flujoCaja.getMontoCierre() != null
                ? flujoCaja.getMontoCierre()
                : flujoCaja.getMontoApertura();
        flujoCaja.setMontoCierre(montoActual.add(pedido.getMontoTotal()));
        flujoCajaRepository.save(flujoCaja);
    }

    // Metodo para obtener flujo de caja del día o crear uno nuevo automáticamente
    private FlujoCaja obtenerOCrearFlujoCajaDiario() {
        return flujoCajaRepository.findCajaAbierta()
                .orElseGet(() -> {
                    // Crear nuevo flujo de caja para el día
                    FlujoCaja nuevoFlujo = new FlujoCaja();
                    nuevoFlujo.setFechaApertura(LocalDateTime.now());
                    nuevoFlujo.setMontoApertura(BigDecimal.ZERO);

                    // Buscar administrador por defecto (el primero disponible)
                    Administrador admin = administradorRepository.findAll().stream()
                            .findFirst()
                            .orElseThrow(() -> new SolicitudIncorrectaException(
                                    "No hay administradores registrados en el sistema. Debe crear al menos uno."));

                    nuevoFlujo.setAdministrador(admin);
                    return flujoCajaRepository.save(nuevoFlujo);
                });
    }

    // Metodo para generar código de referencia único para la transacción
    private String generarCodigoReferencia(String metodoPago) {
        String prefijo;
        switch (metodoPago.toUpperCase()) {
            case "YAPE":
                prefijo = "YAPE";
                break;
            case "PLIN":
                prefijo = "PLIN";
                break;
            case "TARJETA_CREDITO":
            case "TARJETA_DEBITO":
                prefijo = "CARD";
                break;
            case "TRANSFERENCIA":
                prefijo = "TRANS";
                break;
            case "EFECTIVO":
                prefijo = "EFEC";
                break;
            default:
                prefijo = "PAY";
        }

        String fecha = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String random = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        return prefijo + "-" + fecha + "-" + random;
    }

    // Metodo para generar código único de pedido
    private String generarCodigoPedido() {
        String fecha = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String random = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "PED-" + fecha + "-" + random;
    }

    // Metodo para obtener todos los pedidos de un cliente
    public List<PedidoResponse> obtenerPedidosPorCliente(Long clienteId) {
        return pedidoRepository.findByClienteIdOrderByFechaCreacionDesc(clienteId).stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para obtener pedido por ID
    public PedidoResponse obtenerPorId(Long id) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Pedido", id));
        return convertirAResponse(pedido);
    }

    // Método auxiliar para convertir entidad Pedido a DTO PedidoResponse
    private PedidoResponse convertirAResponse(Pedido pedido) {
        PedidoResponse response = new PedidoResponse();
        response.setId(pedido.getId());
        response.setCodigo(pedido.getCodigo());
        response.setClienteId(pedido.getCliente().getId());
        response.setClienteNombre(pedido.getCliente().getNombreUsuario());
        response.setTipoEntrega(pedido.getTipoEntrega().name());

        if (pedido.getDireccionEnvio() != null) {
            PedidoResponse.DireccionResponse dir = new PedidoResponse.DireccionResponse();
            dir.setId(pedido.getDireccionEnvio().getId());
            dir.setCalle(pedido.getDireccionEnvio().getCalle());
            dir.setZonaReparto(pedido.getDireccionEnvio().getZonaReparto());
            dir.setReferencia(pedido.getDireccionEnvio().getReferencia());
            dir.setLatitud(pedido.getDireccionEnvio().getLatitud());
            dir.setLongitud(pedido.getDireccionEnvio().getLongitud());
            response.setDireccionEnvio(dir);
        }

        response.setMetodoPago(pedido.getMetodoPago());
        response.setCostoEnvio(pedido.getCostoEnvio());
        response.setSubtotal(pedido.getSubtotal());
        response.setMontoTotal(pedido.getMontoTotal());
        response.setDescuento(pedido.getDescuento());
        response.setEstado(pedido.getEstado().name());
        response.setFechaCreacion(pedido.getFechaCreacion());
        response.setFechaEntregaProgramada(pedido.getFechaEntregaProgramada());
        response.setAnticipacionHoras(pedido.getAnticipacionHoras());
        response.setNotasEspeciales(pedido.getNotasEspeciales());

        // Convertir detalles
        if (pedido.getDetallesPedido() != null) {
            List<PedidoResponse.DetallePedidoResponse> detalles = pedido.getDetallesPedido().stream()
                    .map(detalle -> {
                        PedidoResponse.DetallePedidoResponse det = new PedidoResponse.DetallePedidoResponse();
                        det.setId(detalle.getId());
                        det.setProductoNombre(detalle.getInventario().getProducto().getNombre());

                        // Obtener primera imagen del producto
                        if (detalle.getInventario().getProducto().getImagenes() != null &&
                                !detalle.getInventario().getProducto().getImagenes().isEmpty()) {
                            det.setProductoImagen(
                                    detalle.getInventario().getProducto().getImagenes().get(0).getUrlImagen());
                        }

                        det.setSabor(detalle.getInventario().getNombreOpcion());
                        det.setTamaño(detalle.getInventario().getValorOpcion());
                        det.setCantidad(detalle.getCantidad());
                        det.setPrecioUnitario(detalle.getPrecioUnitarioFinal());
                        det.setSubtotal(
                                detalle.getPrecioUnitarioFinal().multiply(new BigDecimal(detalle.getCantidad())));
                        return det;
                    })
                    .collect(Collectors.toList());
            response.setDetalles(detalles);
        }

        return response;
    }

    // Metodo para calcular costo de envío basado en la distancia
    private BigDecimal calcularCostoEnvio(BigDecimal latitudDestino, BigDecimal longitudDestino) {

        final double LAT_TIENDA = -5.200596;
        final double LON_TIENDA = -80.633334;

        // Tarifa base (cubre los primeros 2 km)
        final BigDecimal TARIFA_BASE = new BigDecimal("5.00");

        // Costo adicional por km después de los primeros 2 km
        final BigDecimal COSTO_POR_KM = new BigDecimal("0.70");

        // Distancia base incluida en la tarifa
        final double KM_BASE = 2.0;

        // Calcular distancia usando fórmula de Haversine
        double distanciaKm = calcularDistanciaHaversine(
                LAT_TIENDA,
                LON_TIENDA,
                latitudDestino.doubleValue(),
                longitudDestino.doubleValue());

        // Si la distancia es menor o igual a 2 km, cobrar solo tarifa base
        if (distanciaKm <= KM_BASE) {
            return TARIFA_BASE;
        }

        // Calcular kilómetros adicionales
        double kmAdicionales = distanciaKm - KM_BASE;
        BigDecimal costoAdicional = COSTO_POR_KM.multiply(new BigDecimal(kmAdicionales));

        // Costo total = tarifa base + costo adicional
        return TARIFA_BASE.add(costoAdicional).setScale(2, RoundingMode.HALF_UP);
    }

    // Metodo para calcular distancia entre dos puntos usando la fórmula de
    // Haversine
    private double calcularDistanciaHaversine(double lat1, double lon1, double lat2, double lon2) {
        final int RADIO_TIERRA_KM = 6371; // Radio de la Tierra en kilómetros

        // Convertir grados a radianes
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);

        // Aplicar fórmula de Haversine
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                        * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return RADIO_TIERRA_KM * c;
    }
}
