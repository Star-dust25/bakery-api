package com.postres.postres_tienda.service;

import com.postres.postres_tienda.dto.response.AdministradorResponse;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.model.Administrador;
import com.postres.postres_tienda.model.enums.TipoPersona;
import com.postres.postres_tienda.repository.AdministradorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdministradorService {

    private final AdministradorRepository administradorRepository;
    private final PasswordEncoder passwordEncoder;

    // Metodo para crear un nuevo administrador

    @Transactional
    public AdministradorResponse crear(String nombre, String apellido, String email, String password,
            String dni, String telefono, Integer nivelAcceso) {
        // Validar que no exista otro administrador con el mismo email
        if (administradorRepository.findByEmail(email).isPresent()) {
            throw new SolicitudIncorrectaException("Ya existe un administrador con el email: " + email);
        }

        // Validar nivel de acceso (1-10)
        if (nivelAcceso < 1 || nivelAcceso > 10) {
            throw new SolicitudIncorrectaException("El nivel de acceso debe estar entre 1 y 10");
        }

        // Mapeo y guardado
        Administrador admin = new Administrador();
        admin.setNombre(nombre);
        admin.setApellido(apellido);
        admin.setEmail(email);
        admin.setPasswordHash(passwordEncoder.encode(password));
        admin.setDni(dni);
        admin.setTelefono(telefono);
        admin.setTipoPersona(TipoPersona.ADMINISTRADOR);
        admin.setFechaContratacion(LocalDate.now());
        admin.setNivelAcceso(nivelAcceso);

        Administrador saved = administradorRepository.save(admin);
        return convertirAResponse(saved);
    }

    // Metodo para actualizar un administrador existente
    @Transactional
    public AdministradorResponse actualizar(Long id, String nombre, String apellido, String email,
            String dni, String telefono, Integer nivelAcceso) {
        Administrador admin = administradorRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Administrador no encontrado con ID: " + id));

        // Validar email único (si se está cambiando)
        if (!admin.getEmail().equals(email) && administradorRepository.findByEmail(email).isPresent()) {
            throw new SolicitudIncorrectaException("Ya existe un administrador con el email: " + email);
        }

        // Validar nivel de acceso (1-10)
        if (nivelAcceso < 1 || nivelAcceso > 10) {
            throw new SolicitudIncorrectaException("El nivel de acceso debe estar entre 1 y 10");
        }

        // Concatenar nombre y apellido
        admin.setNombre(nombre);
        admin.setApellido(apellido);
        admin.setEmail(email);
        admin.setDni(dni);
        admin.setTelefono(telefono);
        admin.setNivelAcceso(nivelAcceso);

        Administrador updated = administradorRepository.save(admin);
        return convertirAResponse(updated);
    }

    // Metodo para eliminar un administrador
    @Transactional
    public void eliminar(Long id) {
        Administrador admin = administradorRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Administrador no encontrado con ID: " + id));

        // Verificar que no sea el único administrador con nivel 10
        if (admin.getNivelAcceso() == 10) {
            long adminsSuperCount = administradorRepository.findAll().stream()
                    .filter(a -> a.getNivelAcceso() == 10)
                    .count();
            if (adminsSuperCount <= 1) {
                throw new SolicitudIncorrectaException("No se puede eliminar el único administrador con nivel 10");
            }
        }

        administradorRepository.delete(admin);
    }

    // Metodo para cambiar la contraseña de un administrador
    @Transactional
    public AdministradorResponse cambiarPassword(Long id, String passwordAntigua, String passwordNueva) {
        Administrador admin = administradorRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Administrador no encontrado con ID: " + id));

        // Verificar contraseña actual
        if (!passwordEncoder.matches(passwordAntigua, admin.getPasswordHash())) {
            throw new SolicitudIncorrectaException("La contraseña actual es incorrecta");
        }

        // Actualizar contraseña
        admin.setPasswordHash(passwordEncoder.encode(passwordNueva));
        Administrador updated = administradorRepository.save(admin);
        return convertirAResponse(updated);
    }

    // Metodos para buscar administradores por diferentes criterios

    // Buscar administrador por ID
    @Transactional(readOnly = true)
    public AdministradorResponse buscarPorId(Long id) {
        Administrador admin = administradorRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Administrador no encontrado con ID: " + id));
        return convertirAResponse(admin);
    }

    // Buscar administrador por email
    @Transactional(readOnly = true)
    public AdministradorResponse buscarPorEmail(String email) {
        Administrador admin = administradorRepository.findByEmail(email)
                .orElseThrow(() -> new RecursoNoEncontradoException("Administrador no encontrado con email: " + email));
        return convertirAResponse(admin);
    }

    // Buscar todos los administradores
    @Transactional(readOnly = true)
    public List<AdministradorResponse> buscarTodos() {
        List<Administrador> administradores = administradorRepository.findAll();
        return administradores.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Buscar administradores por nivel de acceso
    @Transactional(readOnly = true)
    public List<AdministradorResponse> buscarPorNivelAcceso(Integer nivel) {
        List<Administrador> administradores = administradorRepository.findAll().stream()
                .filter(a -> a.getNivelAcceso().equals(nivel))
                .collect(Collectors.toList());
        return administradores.stream()
                .map(this::convertirAResponse)
                .collect(Collectors.toList());
    }

    // Buscar administradores con nivel de acceso 10 (super administradores)
    @Transactional(readOnly = true)
    public List<AdministradorResponse> buscarSuperAdministradores() {
        return buscarPorNivelAcceso(10);
    }

    // Metodo para actualizar el nivel de acceso de un administrador
    @Transactional
    public AdministradorResponse actualizarNivelAcceso(Long id, Integer nuevoNivel) {
        if (nuevoNivel < 1 || nuevoNivel > 10) {
            throw new SolicitudIncorrectaException("El nivel de acceso debe estar entre 1 y 10");
        }

        Administrador admin = administradorRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Administrador no encontrado con ID: " + id));

        // Si se está bajando de nivel 10, verificar que no sea el último
        if (admin.getNivelAcceso() == 10 && nuevoNivel < 10) {
            long adminsSuperCount = administradorRepository.findAll().stream()
                    .filter(a -> a.getNivelAcceso() == 10)
                    .count();
            if (adminsSuperCount <= 1) {
                throw new SolicitudIncorrectaException(
                        "No se puede bajar el nivel del único administrador con nivel 10");
            }
        }

        admin.setNivelAcceso(nuevoNivel);
        Administrador updated = administradorRepository.save(admin);
        return convertirAResponse(updated);
    }

    // Metodo para verificar si un administrador tiene acceso a una función según
    // nivel
    @Transactional(readOnly = true)
    public boolean tieneAcceso(Long id, Integer nivelRequerido) {
        Administrador admin = administradorRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("Administrador no encontrado con ID: " + id));

        return admin.getNivelAcceso() >= nivelRequerido;
    }

    // Mapeo de entidad a DTO

    private AdministradorResponse convertirAResponse(Administrador admin) {
        AdministradorResponse response = new AdministradorResponse();
        response.setId(admin.getId());
        response.setNombre(admin.getNombre());
        response.setApellido(admin.getApellido());
        response.setEmail(admin.getEmail());
        response.setDni(admin.getDni());
        response.setTelefono(admin.getTelefono());
        response.setNivelAcceso(admin.getNivelAcceso());
        return response;
    }
}
