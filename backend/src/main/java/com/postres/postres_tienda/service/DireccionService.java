package com.postres.postres_tienda.service;

import com.postres.postres_tienda.dto.request.DireccionRequest;
import com.postres.postres_tienda.dto.response.DireccionResponse;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.model.Cliente;
import com.postres.postres_tienda.model.Direccion;
import com.postres.postres_tienda.repository.ClienteRepository;
import com.postres.postres_tienda.repository.DireccionRepository;
import com.postres.postres_tienda.repository.PedidoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DireccionService {

    private final DireccionRepository direccionRepository;
    private final ClienteRepository clienteRepository;
    private final PedidoRepository pedidoRepository;

    // Metodo para obtener todas las direcciones de un cliente
    public List<DireccionResponse> obtenerDireccionesCliente(Long clienteId) {
        return direccionRepository.findByClienteId(clienteId)
                .stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para obtener una dirección por ID y cliente
    public DireccionResponse obtenerDireccionPorId(Long id, Long clienteId) {
        Direccion direccion = direccionRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Dirección no encontrada"));

        if (!direccion.getCliente().getId().equals(clienteId)) {
            throw new RecursoNoEncontradoException("No tienes acceso a esta dirección");
        }

        return convertirAResponse(direccion);
    }

    // Metodo para crear una nueva dirección
    @Transactional
    public DireccionResponse crearDireccion(Long clienteId, DireccionRequest request) {
        System.out.println("=== CREAR DIRECCIÓN LLAMADO ===");
        System.out.println("Cliente ID: " + clienteId);
        System.out.println("Calle: " + request.getCalle());
        System.out.println("Zona: " + request.getZonaReparto());
        System.out.println("Tel Contacto: " + request.getTelContacto());

        Cliente cliente = clienteRepository.findById(clienteId)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente no encontrado"));

        // Verificar si es la primera dirección del cliente
        List<Direccion> direccionesExistentes = direccionRepository.findByClienteId(clienteId);
        boolean esPrimeraDireccion = direccionesExistentes.isEmpty();

        System.out.println("Direcciones existentes: " + direccionesExistentes.size());
        System.out.println("¿Es primera dirección?: " + esPrimeraDireccion);

        // Si es predeterminada O es la primera dirección, quitar la predeterminada
        // actual
        if (Boolean.TRUE.equals(request.getEsPredeterminada()) || esPrimeraDireccion) {
            direccionRepository.findByClienteIdAndEsPredeterminadaTrue(clienteId)
                    .ifPresent(dir -> {
                        dir.setEsPredeterminada(false);
                        direccionRepository.save(dir);
                    });
        }

        Direccion direccion = new Direccion();
        direccion.setCliente(cliente);
        direccion.setCalle(request.getCalle());
        direccion.setZonaReparto(request.getZonaReparto());
        direccion.setReferencia(request.getReferencia());
        direccion.setTelContacto(request.getTelContacto());
        direccion.setLatitud(request.getLatitud());
        direccion.setLongitud(request.getLongitud());
        // Si es la primera dirección, marcarla como predeterminada automáticamente
        direccion.setEsPredeterminada(
                esPrimeraDireccion || (request.getEsPredeterminada() != null && request.getEsPredeterminada()));

        direccion = direccionRepository.save(direccion);
        return convertirAResponse(direccion);
    }

    // Metodo para actualizar una dirección
    @Transactional
    public DireccionResponse actualizarDireccion(Long id, Long clienteId, DireccionRequest request) {
        Direccion direccion = direccionRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Dirección no encontrada"));

        if (!direccion.getCliente().getId().equals(clienteId)) {
            throw new RecursoNoEncontradoException("No tienes acceso a esta dirección");
        }

        // Si es predeterminada, quitar la predeterminada actual
        if (Boolean.TRUE.equals(request.getEsPredeterminada()) && !direccion.getEsPredeterminada()) {
            direccionRepository.findByClienteIdAndEsPredeterminadaTrue(clienteId)
                    .ifPresent(dir -> {
                        if (!dir.getId().equals(id)) {
                            dir.setEsPredeterminada(false);
                            direccionRepository.save(dir);
                        }
                    });
        }

        direccion.setCalle(request.getCalle());
        direccion.setZonaReparto(request.getZonaReparto());
        direccion.setReferencia(request.getReferencia());
        direccion.setTelContacto(request.getTelContacto());
        direccion.setLatitud(request.getLatitud());
        direccion.setLongitud(request.getLongitud());
        direccion.setEsPredeterminada(request.getEsPredeterminada() != null ? request.getEsPredeterminada() : false);

        direccion = direccionRepository.save(direccion);
        return convertirAResponse(direccion);
    }

    // Metodo para eliminar una dirección
    @Transactional
    public void eliminarDireccion(Long id, Long clienteId) {
        Direccion direccion = direccionRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Dirección no encontrada"));

        if (!direccion.getCliente().getId().equals(clienteId)) {
            throw new RecursoNoEncontradoException("No tienes acceso a esta dirección");
        }

        // Verificar si la dirección está siendo usada en algún pedido
        if (pedidoRepository.existsByDireccionEnvioId(id)) {
            throw new SolicitudIncorrectaException(
                    "No puedes eliminar esta dirección porque está asociada a uno o más pedidos.");
        }

        direccionRepository.delete(direccion);
    }

    // Metodo para establecer una dirección como predeterminada
    @Transactional
    public DireccionResponse establecerPredeterminada(Long id, Long clienteId) {
        Direccion direccion = direccionRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Dirección no encontrada"));

        if (!direccion.getCliente().getId().equals(clienteId)) {
            throw new RecursoNoEncontradoException("No tienes acceso a esta dirección");
        }

        // Quitar predeterminada actual
        direccionRepository.findByClienteIdAndEsPredeterminadaTrue(clienteId)
                .ifPresent(dir -> {
                    dir.setEsPredeterminada(false);
                    direccionRepository.save(dir);
                });

        // Establecer nueva predeterminada
        direccion.setEsPredeterminada(true);
        direccion = direccionRepository.save(direccion);

        return convertirAResponse(direccion);
    }

    // Mapeo de Direccion a DireccionResponse
    private DireccionResponse convertirAResponse(Direccion direccion) {
        return DireccionResponse.builder()
                .id(direccion.getId())
                .calle(direccion.getCalle())
                .zonaReparto(direccion.getZonaReparto())
                .referencia(direccion.getReferencia())
                .telContacto(direccion.getTelContacto())
                .latitud(direccion.getLatitud())
                .longitud(direccion.getLongitud())
                .esPredeterminada(direccion.getEsPredeterminada())
                .build();
    }
}
