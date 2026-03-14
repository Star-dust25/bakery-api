package com.postres.postres_tienda.service;

import com.postres.postres_tienda.dto.request.ClienteRequest;
import com.postres.postres_tienda.dto.response.ClienteResponse;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.model.Cliente;
import com.postres.postres_tienda.model.enums.TipoAutenticacion;
import com.postres.postres_tienda.model.enums.TipoPersona;
import com.postres.postres_tienda.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ClienteService {

    private final ClienteRepository clienteRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailVerificacionService emailVerificacionService;

    // Metodo para obtener todos los clientes
    public List<ClienteResponse> buscarTodos() {
        return clienteRepository.findAll().stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Metodo para obtener cliente por ID
    public ClienteResponse buscarPorId(Long id) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente", id));
        return convertirAResponse(cliente);
    }

    // Metodo para obtener cliente por email
    public ClienteResponse buscarPorEmail(String email) {
        Cliente cliente = clienteRepository.findByEmail(email)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente", "email", email));
        return convertirAResponse(cliente);
    }

    // Metodo para registrar nuevo cliente
    @Transactional
    public ClienteResponse registrar(ClienteRequest request) {
        // VALIDAR: Email requerido
        if (request.getEmail() == null || request.getEmail().trim().isEmpty()) {
            throw new SolicitudIncorrectaException("El correo electrónico es obligatorio");
        }

        // VALIDAR: Contraseña requerida
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            throw new SolicitudIncorrectaException("La contraseña es obligatoria");
        }

        // VALIDAR: Contraseña segura
        validarContraseñaSegura(request.getPassword());

        // Verificar si ya existe un cliente con este email
        Optional<Cliente> clienteExistente = clienteRepository.findByEmail(request.getEmail());

        Cliente cliente;
        if (clienteExistente.isPresent()) {
            cliente = clienteExistente.get();

            // Si el email YA está verificado, no permitir re-registro
            if (cliente.getEmailVerificado()) {
                throw new SolicitudIncorrectaException("Este correo ya está registrado y verificado");
            }

            // Si NO está verificado, permitir actualizar la contraseña y reenviar token
            System.out.println("Re-registro detectado para email no verificado: " + request.getEmail());
            cliente.setPasswordHash(passwordEncoder.encode(request.getPassword()));
            cliente.setFechaRegistro(LocalDate.now()); // Actualizar fecha de registro
        } else {
            // Crear nuevo cliente
            cliente = new Cliente();
            cliente.setEmail(request.getEmail());
            cliente.setNombreUsuario(extraerNombreUsuario(request.getEmail()));
            cliente.setPasswordHash(passwordEncoder.encode(request.getPassword()));
            cliente.setTipoPersona(TipoPersona.CLIENTE);
            cliente.setTipoAutenticacion(TipoAutenticacion.LOCAL);
            cliente.setFechaRegistro(LocalDate.now());
            cliente.setGoogleId("No Aplica");
            cliente.setFotoPerfilUrl("No Aplica");
            cliente.setEmailVerificado(false);
        }

        Cliente saved = clienteRepository.save(cliente);

        // Enviar email de verificación (no bloquea el registro si falla)
        try {
            emailVerificacionService.generarYEnviarToken(saved);
        } catch (Exception e) {
            System.err.println("Error al enviar email de verificación: " + e.getMessage());
            // No lanzar excepción y permitir que el registro continúe
        }

        return convertirAResponse(saved);
    }

    // Extraer nombre de usuario del email
    private String extraerNombreUsuario(String email) {
        if (email != null && email.contains("@")) {
            return email.substring(0, email.indexOf("@"));
        }
        return email;
    }

    // Metodo para iniciar sesión
    public ClienteResponse iniciarSesion(String email, String password) {
        Cliente cliente = clienteRepository.findByEmail(email)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente", "email", email));

        // Verificar password
        if (!passwordEncoder.matches(password, cliente.getPasswordHash())) {
            throw new SolicitudIncorrectaException("Credenciales incorrectas");
        }

        // Verificar que el email esté verificado (solo para cuentas con contraseña)
        if (cliente.getPasswordHash() != null && !cliente.getEmailVerificado()) {
            throw new SolicitudIncorrectaException(
                    "Por favor, confirma tu registro en tu email antes de iniciar sesión");
        }

        return convertirAResponse(cliente);
    }

    // Metodo para actualizar cliente
    @Transactional
    public ClienteResponse actualizar(Long id, ClienteRequest request) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente", id));

        // Actualizar nombre de usuario si se proporciona
        if (request.getNombreUsuario() != null && !request.getNombreUsuario().isEmpty()) {
            cliente.setNombreUsuario(request.getNombreUsuario());
        }

        // El frontend siempre envía fechaNacimiento (puede ser null o LocalDate)
        // Si es null, borramos la fecha y cambiamos estado a PENDIENTE
        if (request.getFechaNacimiento() != null) {
            cliente.setFechaNacimiento(request.getFechaNacimiento());
            cliente.setEstadoFechaNacimiento(com.postres.postres_tienda.model.enums.EstadoFechaNacimiento.REGISTRADA);
        } else {
            cliente.setFechaNacimiento(null);
            cliente.setEstadoFechaNacimiento(com.postres.postres_tienda.model.enums.EstadoFechaNacimiento.PENDIENTE);
        }

        // Cambiar contraseña si se proporciona nuevaPassword
        if (request.getNuevaPassword() != null && !request.getNuevaPassword().isEmpty()) {
            // Validar que se proporcione confirmación
            if (request.getConfirmarNuevaPassword() == null || request.getConfirmarNuevaPassword().isEmpty()) {
                throw new SolicitudIncorrectaException("Debes confirmar la nueva contraseña");
            }

            // Validar que las contraseñas coincidan
            if (!request.getNuevaPassword().equals(request.getConfirmarNuevaPassword())) {
                throw new SolicitudIncorrectaException("Las contraseñas no coinciden");
            }

            cliente.setPasswordHash(passwordEncoder.encode(request.getNuevaPassword()));
        }

        Cliente updated = clienteRepository.save(cliente);
        return convertirAResponse(updated);
    }

    // Mapeo de Cliente a ClienteResponse

    private ClienteResponse convertirAResponse(Cliente cliente) {
        ClienteResponse response = new ClienteResponse();
        response.setId(cliente.getId());
        response.setEmail(cliente.getEmail());
        response.setNombreUsuario(cliente.getNombreUsuario());
        response.setFechaRegistro(cliente.getFechaRegistro());
        response.setFechaNacimiento(cliente.getFechaNacimiento());
        response.setEstadoFechaNacimiento(cliente.getEstadoFechaNacimiento());
        response.setEmailVerificado(cliente.getEmailVerificado());
        response.setFotoPerfilUrl(cliente.getFotoPerfilUrl());
        return response;
    }

    // Validar que la contraseña sea segura
    private void validarContraseñaSegura(String password) {
        if (password.length() < 8) {
            throw new SolicitudIncorrectaException("La contraseña debe tener al menos 8 caracteres");
        }

        if (!password.matches(".*[A-Z].*")) {
            throw new SolicitudIncorrectaException("La contraseña debe contener al menos una letra mayúscula");
        }

        if (!password.matches(".*[a-z].*")) {
            throw new SolicitudIncorrectaException("La contraseña debe contener al menos una letra minúscula");
        }

        if (!password.matches(".*[0-9].*")) {
            throw new SolicitudIncorrectaException("La contraseña debe contener al menos un número");
        }

        if (!password.matches(".*[!@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>\\/?].*")) {
            throw new SolicitudIncorrectaException(
                    "La contraseña debe contener al menos un carácter especial (!@#$%^&*)");
        }
    }
}
