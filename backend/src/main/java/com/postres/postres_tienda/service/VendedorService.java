package com.postres.postres_tienda.service;

import com.postres.postres_tienda.dto.response.VendedorResponse;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.model.Vendedor;
import com.postres.postres_tienda.model.enums.TipoPersona;
import com.postres.postres_tienda.repository.VendedorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VendedorService {

    private final VendedorRepository vendedorRepository;
    private final PasswordEncoder passwordEncoder;

    // Metodo para crear nuevo vendedor
    @Transactional
    public VendedorResponse crear(String nombre, String apellido, String email, String password,
            String telefono, String turno, String observaciones) {
        // Validar que no exista otro vendedor con el mismo email
        if (vendedorRepository.findByEmail(email).isPresent()) {
            throw new SolicitudIncorrectaException("Ya existe un vendedor con el email: " + email);
        }

        Vendedor vendedor = new Vendedor();
        vendedor.setNombre(nombre);
        vendedor.setApellido(apellido);
        vendedor.setEmail(email);
        vendedor.setPasswordHash(passwordEncoder.encode(password));
        vendedor.setTelefono(telefono);
        vendedor.setTipoPersona(TipoPersona.VENDEDOR);
        vendedor.setTurno(turno);
        vendedor.setFechaInicio(java.time.LocalDate.now());
        vendedor.setActivo(true);
        vendedor.setObservaciones(observaciones);

        Vendedor saved = vendedorRepository.save(vendedor);
        return convertirAResponse(saved);
    }

    // Metodo para actualizar vendedor
    @Transactional
    public VendedorResponse actualizar(Long id, String nombre, String apellido, String email,
            String telefono, String turno, String observaciones, Boolean activo) {
        Vendedor vendedor = vendedorRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Vendedor no encontrado con ID: " + id));

        // Validar email único (si se está cambiando)
        if (!vendedor.getEmail().equals(email) && vendedorRepository.findByEmail(email).isPresent()) {
            throw new SolicitudIncorrectaException("Ya existe un vendedor con el email: " + email);
        }

        vendedor.setNombre(nombre);
        vendedor.setApellido(apellido);
        vendedor.setEmail(email);
        vendedor.setTelefono(telefono);
        vendedor.setTurno(turno);
        vendedor.setObservaciones(observaciones);
        if (activo != null) {
            vendedor.setActivo(activo);
        }

        Vendedor updated = vendedorRepository.save(vendedor);
        return convertirAResponse(updated);
    }

    // Metodo para eliminar vendedor
    @Transactional
    public void eliminar(Long id) {
        Vendedor vendedor = vendedorRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Vendedor no encontrado con ID: " + id));

        vendedorRepository.delete(vendedor);
    }

    // Metodo para cambiar contraseña de vendedor
    @Transactional
    public VendedorResponse cambiarPassword(Long id, String oldPassword, String newPassword) {
        Vendedor vendedor = vendedorRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Vendedor no encontrado con ID: " + id));

        // Verificar contraseña actual
        if (!passwordEncoder.matches(oldPassword, vendedor.getPasswordHash())) {
            throw new SolicitudIncorrectaException("La contraseña actual es incorrecta");
        }

        // Actualizar contraseña
        vendedor.setPasswordHash(passwordEncoder.encode(newPassword));
        Vendedor updated = vendedorRepository.save(vendedor);
        return convertirAResponse(updated);
    }

    // Buscar vendedor por ID
    @Transactional(readOnly = true)
    public VendedorResponse buscarPorId(Long id) {
        Vendedor vendedor = vendedorRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Vendedor no encontrado con ID: " + id));
        return convertirAResponse(vendedor);
    }

    // Buscar vendedor por email
    @Transactional(readOnly = true)
    public VendedorResponse buscarPorEmail(String email) {
        Vendedor vendedor = vendedorRepository.findByEmail(email)
                .orElseThrow(() -> new RecursoNoEncontradoException("Vendedor no encontrado con email: " + email));
        return convertirAResponse(vendedor);
    }

    // Buscar todos los vendedores
    @Transactional(readOnly = true)
    public List<VendedorResponse> buscarTodos() {
        List<Vendedor> vendedores = vendedorRepository.findAll();
        return vendedores.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Buscar vendedores activos
    @Transactional(readOnly = true)
    public List<VendedorResponse> buscarActivos() {
        List<Vendedor> vendedores = vendedorRepository.findByActivoTrue();
        return vendedores.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Cambiar estado activo/inactivo de vendedor
    @Transactional
    public VendedorResponse cambiarEstado(Long id, Boolean nuevoEstado) {
        Vendedor vendedor = vendedorRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Vendedor no encontrado con ID: " + id));

        vendedor.setActivo(nuevoEstado);
        Vendedor updated = vendedorRepository.save(vendedor);
        return convertirAResponse(updated);
    }

    // Método auxiliar para convertir entidad Vendedor a DTO VendedorResponse
    private VendedorResponse convertirAResponse(Vendedor vendedor) {
        VendedorResponse response = new VendedorResponse();
        response.setId(vendedor.getId());
        response.setNombre(vendedor.getNombre());
        response.setApellido(vendedor.getApellido());
        response.setEmail(vendedor.getEmail());
        response.setTelefono(vendedor.getTelefono());
        response.setTurno(vendedor.getTurno());
        response.setFechaInicio(vendedor.getFechaInicio());
        response.setActivo(vendedor.getActivo());
        response.setObservaciones(vendedor.getObservaciones());
        return response;
    }
}
