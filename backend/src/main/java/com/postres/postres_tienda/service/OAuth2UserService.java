package com.postres.postres_tienda.service;

import com.postres.postres_tienda.model.Cliente;
import com.postres.postres_tienda.model.enums.EstadoFechaNacimiento;
import com.postres.postres_tienda.model.enums.TipoAutenticacion;
import com.postres.postres_tienda.model.enums.TipoPersona;
import com.postres.postres_tienda.repository.ClienteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class OAuth2UserService extends DefaultOAuth2UserService {

    private final ClienteRepository clienteRepository;

    // Metodo para cargar usuario OAuth2
    @Override
    @Transactional
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oauth2User = super.loadUser(userRequest);

        // Obtener información del usuario de Google
        String email = oauth2User.getAttribute("email");
        String googleId = oauth2User.getAttribute("sub");
        String fotoPerfil = oauth2User.getAttribute("picture");

        // Buscar o crear el cliente
        Optional<Cliente> clienteExistente = clienteRepository.findByEmail(email);

        Cliente cliente;
        if (clienteExistente.isPresent()) {
            cliente = clienteExistente.get();

            // VALIDAR: Si el cliente se registró con LOCAL (email/contraseña)
            // NO permitir login con Google
            if (cliente.getTipoAutenticacion() == TipoAutenticacion.LOCAL) {
                System.err.println("Intento de login con Google para cuenta LOCAL: " + email);
                throw new OAuth2AuthenticationException(
                        "Este email ya está registrado con contraseña. Por favor, inicia sesión con tu email y contraseña.");
            }

            // Actualizar información si es necesario (solo para cuentas GOOGLE)
            if (cliente.getGoogleId() == null) {
                cliente.setGoogleId(googleId);
            }
            if (fotoPerfil != null) {
                cliente.setFotoPerfilUrl(fotoPerfil);
            }
        } else {
            // Crear nuevo cliente
            cliente = new Cliente();
            cliente.setEmail(email);
            cliente.setNombreUsuario(extraerNombreUsuario(email)); // Generar nombre de usuario desde el email
            cliente.setGoogleId(googleId);
            cliente.setFotoPerfilUrl(fotoPerfil);
            cliente.setPasswordHash(null); // Sin contraseña, podrá agregarla en el perfil
            cliente.setFechaNacimiento(null); // Sin fecha de nacimiento, podrá agregarla en el perfil
            cliente.setTipoPersona(TipoPersona.CLIENTE);
            cliente.setTipoAutenticacion(TipoAutenticacion.GOOGLE);
            cliente.setEmailVerificado(true); // Google ya verificó el email
            cliente.setEstadoFechaNacimiento(EstadoFechaNacimiento.PENDIENTE);
            cliente.setFechaRegistro(LocalDate.now());
        }

        clienteRepository.save(cliente);

        return oauth2User;
    }

    // Extraer nombre de usuario del email
    private String extraerNombreUsuario(String email) {
        if (email != null && email.contains("@")) {
            return email.substring(0, email.indexOf("@"));
        }
        return email;
    }
}
