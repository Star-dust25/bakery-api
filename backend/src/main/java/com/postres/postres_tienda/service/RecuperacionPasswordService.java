package com.postres.postres_tienda.service;

import com.postres.postres_tienda.exception.RecursoNoEncontradoException;
import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.model.Cliente;
import com.postres.postres_tienda.model.TokenRecuperacionPassword;
import com.postres.postres_tienda.repository.ClienteRepository;
import com.postres.postres_tienda.repository.TokenRecuperacionPasswordRepository;
import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class RecuperacionPasswordService {

    private final ClienteRepository clienteRepository;
    private final TokenRecuperacionPasswordRepository tokenRepository;
    private final EmailService emailService;
    private final PasswordEncoder passwordEncoder;

    // Almacenamiento de tiempo del último envío (email -> LocalDateTime)
    private final Map<String, LocalDateTime> ultimoEnvio = new ConcurrentHashMap<>();

    // Tiempo de espera entre envíos en segundos
    private static final int TIEMPO_ESPERA_SEGUNDOS = 30;

    // Solicitar recuperación de contraseña
    @Transactional
    public void solicitarRecuperacion(String email) throws MessagingException {
        System.out.println("=== Solicitando recuperación de contraseña para: " + email);

        // Verificar que el cliente existe
        Cliente cliente = clienteRepository.findByEmail(email)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente", "email", email));

        // Verificar que el cliente ha verificado su email
        if (!cliente.getEmailVerificado()) {
            throw new SolicitudIncorrectaException(
                    "Debes verificar tu correo electrónico antes de poder recuperar tu contraseña. " +
                            "Revisa tu bandeja de entrada o solicita un nuevo código de verificación.");
        }

        // Verificar que el cliente tiene contraseña (no es OAuth2)
        if (cliente.getPasswordHash() == null || cliente.getPasswordHash().isEmpty()) {
            throw new SolicitudIncorrectaException(
                    "Esta cuenta fue creada con Google OAuth2 y no tiene contraseña. " +
                            "Por favor, inicia sesión con Google.");
        }

        // Verificar si ya se envió un código recientemente (rate limiting)
        LocalDateTime ahora = LocalDateTime.now();
        LocalDateTime ultimoEnvioTiempo = ultimoEnvio.get(email);

        if (ultimoEnvioTiempo != null) {
            long segundosTranscurridos = java.time.Duration.between(ultimoEnvioTiempo, ahora).getSeconds();
            if (segundosTranscurridos < TIEMPO_ESPERA_SEGUNDOS) {
                long segundosRestantes = TIEMPO_ESPERA_SEGUNDOS - segundosTranscurridos;
                throw new SolicitudIncorrectaException(
                        "Debes esperar " + segundosRestantes + " segundos antes de solicitar un nuevo código.");
            }
        }

        // Buscar y eliminar tokens anteriores del cliente (si existen)
        tokenRepository.findTopByClienteOrderByFechaCreacionDesc(cliente).ifPresent(tokenAnterior -> {
            System.out.println("Eliminando token anterior: " + tokenAnterior.getToken());
            tokenRepository.delete(tokenAnterior);
            tokenRepository.flush();
        });

        // Generar código de 6 dígitos
        String codigo = generarCodigoAleatorio();
        System.out.println("Código generado: " + codigo);

        // Crear y guardar token en BD
        TokenRecuperacionPassword token = new TokenRecuperacionPassword(codigo, cliente);
        tokenRepository.save(token);
        System.out.println("Token guardado en BD con ID: " + token.getId());

        // Registrar el tiempo de este envío
        ultimoEnvio.put(email, ahora);

        // Enviar email
        emailService.enviarCodigoRecuperacion(email, codigo);
        System.out.println("Email enviado exitosamente");
    }

    // Verificar código de recuperación
    @Transactional(readOnly = true)
    public boolean verificarCodigo(String email, String codigo) {
        System.out.println("=== Verificando código para: " + email);

        // Buscar cliente
        Cliente cliente = clienteRepository.findByEmail(email)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente", "email", email));

        // Buscar el token más reciente del cliente
        TokenRecuperacionPassword token = tokenRepository.findTopByClienteOrderByFechaCreacionDesc(cliente)
                .orElseThrow(
                        () -> new SolicitudIncorrectaException("No hay solicitud de recuperación para este email"));

        System.out.println("Token encontrado: " + token.getToken());
        System.out.println("Token expirado: " + token.isExpirado());
        System.out.println("Token utilizado: " + token.getUtilizado());

        // Verificar si el token está expirado
        if (token.isExpirado()) {
            throw new SolicitudIncorrectaException("El código ha expirado. Solicita uno nuevo.");
        }

        // Verificar si el código es correcto
        if (!token.getToken().equals(codigo)) {
            throw new SolicitudIncorrectaException("Código incorrecto");
        }

        System.out.println("Código verificado exitosamente");
        return true;
    }

    // Cambiar contraseña
    @Transactional
    public void cambiarPassword(String email, String codigo, String nuevaPassword) {
        System.out.println("=== Cambiando contraseña para: " + email);

        // Verificar código nuevamente
        verificarCodigo(email, codigo);

        // Obtener cliente
        Cliente cliente = clienteRepository.findByEmail(email)
                .orElseThrow(() -> new RecursoNoEncontradoException("Cliente", "email", email));

        // Obtener el token
        TokenRecuperacionPassword token = tokenRepository.findTopByClienteOrderByFechaCreacionDesc(cliente)
                .orElseThrow(() -> new SolicitudIncorrectaException("Token no encontrado"));

        // Cambiar contraseña
        cliente.setPasswordHash(passwordEncoder.encode(nuevaPassword));
        clienteRepository.save(cliente);
        System.out.println("Contraseña actualizada");

        // Marcar token como utilizado
        token.setUtilizado(true);
        token.setFechaUtilizacion(LocalDateTime.now());
        tokenRepository.save(token);
        System.out.println("Token marcado como utilizado");
    }

    // Limpiar tokens expirados (tarea programada)
    @Scheduled(cron = "0 0 * * * *") // Cada hora en punto
    @Transactional
    public void limpiarTokensExpirados() {
        System.out.println("=== Iniciando limpieza de tokens de recuperación expirados ===");

        LocalDateTime ahora = LocalDateTime.now();

        // Buscar tokens expirados y no utilizados
        List<TokenRecuperacionPassword> tokensExpirados = tokenRepository
                .findByUtilizadoFalseAndFechaExpiracionBefore(ahora);

        System.out.println("Tokens de recuperación expirados encontrados: " + tokensExpirados.size());

        for (TokenRecuperacionPassword token : tokensExpirados) {
            System.out.println("Eliminando token expirado para: " + token.getCliente().getEmail());
            tokenRepository.delete(token);
        }

        System.out.println("=== Limpieza de tokens de recuperación completada ===");
    }

    // Generar código aleatorio de 6 dígitos
    private String generarCodigoAleatorio() {
        SecureRandom random = new SecureRandom();
        int codigo = 100000 + random.nextInt(900000); // Rango 100000-999999
        return String.valueOf(codigo);
    }
}
