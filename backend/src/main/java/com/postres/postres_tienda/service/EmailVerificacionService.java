package com.postres.postres_tienda.service;

import com.postres.postres_tienda.exception.SolicitudIncorrectaException;
import com.postres.postres_tienda.model.Cliente;
import com.postres.postres_tienda.model.TokenVerificacionEmail;
import com.postres.postres_tienda.repository.ClienteRepository;
import com.postres.postres_tienda.repository.PersonaRepository;
import com.postres.postres_tienda.repository.TokenVerificacionEmailRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class EmailVerificacionService {

    private final ClienteRepository clienteRepository;
    private final PersonaRepository personaRepository;
    private final TokenVerificacionEmailRepository tokenRepository;
    private final EmailService emailService;

    // Generar y enviar token de verificación por email
    @Transactional
    public String generarYEnviarToken(Cliente cliente) {
        // Buscar y eliminar tokens anteriores del cliente (si existen)
        tokenRepository.findByCliente(cliente).ifPresent(tokenAnterior -> {
            tokenRepository.delete(tokenAnterior);
            tokenRepository.flush();
        });

        // Generar token único
        String tokenValue = UUID.randomUUID().toString();

        // Crear y guardar nuevo token en BD
        TokenVerificacionEmail token = new TokenVerificacionEmail(tokenValue, cliente);
        tokenRepository.save(token);

        // Enviar email de verificación
        enviarEmailVerificacion(cliente.getEmail(), tokenValue);

        return tokenValue;
    }

    // Enviar email de verificación con enlace
    private void enviarEmailVerificacion(String email, String token) {
        String urlVerificacion = "http://localhost:5173/verificacion-email/" + token;
        String asunto = "Confirma tu registro en Artesano - Postres Artesanales";

        String cuerpoHtml = """
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Confirma tu registro</title>
                </head>
                <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: linear-gradient(135deg, #1A1A1A 0%%, #2D2D2D 100%%);">
                    <table width="100%%" cellpadding="0" cellspacing="0" style="background: linear-gradient(135deg, #1A1A1A 0%%, #2D2D2D 100%%); padding: 40px 20px;">
                        <tr>
                            <td align="center">
                                <table width="600" cellpadding="0" cellspacing="0" style="background-color: #2D2D2D; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 40px rgba(244, 196, 48, 0.1);">
                                    <!-- Header con gradiente -->
                                    <tr>
                                        <td style="background: linear-gradient(135deg, #F4C430 0%%, #FFD700 100%%); padding: 40px 30px; text-align: center;">
                                            <h1 style="margin: 0; color: #1A1A1A; font-size: 32px; font-weight: bold; text-shadow: 2px 2px 4px rgba(0,0,0,0.1);">
                                                Artesano - Postres Artesanales
                                            </h1>
                                        </td>
                                    </tr>

                                    <!-- Contenido principal -->
                                    <tr>
                                        <td style="padding: 40px 30px; color: #FFFFFF;">
                                            <h2 style="color: #F4C430; margin-top: 0; font-size: 24px;">
                                                ¡Bienvenido a Artesano - Postres Artesanales!
                                            </h2>

                                            <p style="font-size: 16px; line-height: 1.6; margin: 20px 0; color: #E0E0E0;">
                                                Gracias por registrarte en nuestra tienda de postres. Para completar tu registro y poder disfrutar de nuestros deliciosos productos, necesitamos que confirmes tu dirección de email.
                                            </p>

                                            <p style="font-size: 16px; line-height: 1.6; margin: 20px 0; color: #E0E0E0;">
                                                <strong style="color: #F4C430;">¿Te has registrado en Dulce Encanto?</strong>
                                            </p>

                                            <p style="font-size: 14px; line-height: 1.6; margin: 20px 0; color: #B0B0B0;">
                                                Si fuiste tú, haz clic en el botón de abajo para confirmar tu cuenta:
                                            </p>

                                            <!-- Botón de confirmación -->
                                            <div style="text-align: center; margin: 30px 0;">
                                                <a href="%s"
                                                   style="display: inline-block;
                                                          background: linear-gradient(135deg, #F4C430 0%%, #FFD700 100%%);
                                                          color: #1A1A1A;
                                                          padding: 16px 40px;
                                                          text-decoration: none;
                                                          border-radius: 30px;
                                                          font-weight: bold;
                                                          font-size: 16px;
                                                          box-shadow: 0 4px 15px rgba(244, 196, 48, 0.3);
                                                          transition: all 0.3s ease;">
                                                    Sí, confirmo mi registro
                                                </a>
                                            </div>

                                            <div style="background-color: #3D3D3D; border-left: 4px solid #F4C430; padding: 15px; margin: 25px 0; border-radius: 8px;">
                                                <p style="margin: 0; font-size: 13px; color: #B0B0B0;">
                                                    <strong style="color: #F4C430;">Importante:</strong><br>
                                                    Si no te has registrado en Artesano - Postres Artesanales, simplemente ignora este email. Tu dirección de email no será utilizada sin tu confirmación.
                                                </p>
                                            </div>

                                            <div style="background-color: #252525; padding: 15px; margin: 25px 0; border-radius: 8px; border: 1px solid #3D3D3D;">
                                                <p style="margin: 0; font-size: 12px; color: #808080; text-align: center;">
                                                    Este enlace expirará en <strong style="color: #F4C430;">24 horas</strong> por seguridad.
                                                </p>
                                            </div>
                                        </td>
                                    </tr>

                                    <!-- Footer -->
                                    <tr>
                                        <td style="background-color: #1A1A1A; padding: 25px 30px; text-align: center; border-top: 1px solid #3D3D3D;">
                                            <p style="margin: 0 0 10px 0; color: #808080; font-size: 12px;">
                                                © 2025 Artesano - Tienda de Postres Artesanales. Todos los derechos reservados.
                                            </p>
                                            <p style="margin: 0; color: #606060; font-size: 11px;">
                                                Este es un email automático, por favor no respondas a este mensaje.
                                            </p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                </body>
                </html>
                """
                .formatted(urlVerificacion);

        emailService.enviarEmail(email, asunto, cuerpoHtml);
    }

    // Verificar email usando el token
    @Transactional
    public void verificarEmail(String tokenValue) {
        System.out.println("=== Intentando verificar email con token: " + tokenValue);

        // Buscar el token en BD
        TokenVerificacionEmail token = tokenRepository.findByToken(tokenValue)
                .orElseThrow(() -> new SolicitudIncorrectaException("Token de verificación inválido o expirado"));

        System.out.println("Token encontrado para cliente ID: " + token.getCliente().getId());

        // Validar que el token no está expirado
        if (token.isExpirado()) {
            System.err.println("Token expirado");
            throw new SolicitudIncorrectaException(
                    "El enlace de verificación ha expirado. Por favor, solicita uno nuevo.");
        }

        System.out.println("Token válido, no está expirado");

        // Verificar si YA está verificado (permitir múltiples confirmaciones)
        if (token.getVerificado()) {
            System.out.println("El token ya fue usado - permitiendo confirmación múltiple");
            return;
        }

        Cliente cliente = token.getCliente();
        System.out.println("Cliente: " + cliente.getEmail());
        System.out.println("Estado verificado actual: " + cliente.getEmailVerificado());

        // Marcar email como verificado
        cliente.setEmailVerificado(true);
        clienteRepository.save(cliente);

        // Marcar token como verificado y guardar fecha de verificación
        token.setVerificado(true);
        token.setFechaVerificacion(LocalDateTime.now());
        tokenRepository.save(token);

        System.out.println("Email verificado exitosamente para: " + cliente.getEmail());
    }

    // Tarea programada para limpiar usuarios no verificados
    @Scheduled(cron = "0 0 * * * *") // Cada hora en punto
    @Transactional
    public void limpiarUsuariosNoVerificados() {
        System.out.println("=== Iniciando limpieza de usuarios no verificados ===");

        LocalDateTime ahora = LocalDateTime.now();

        // Buscar tokens expirados y no verificados
        List<TokenVerificacionEmail> tokensExpirados = tokenRepository
                .findByVerificadoFalseAndFechaExpiracionBefore(ahora);

        System.out.println("Tokens expirados encontrados: " + tokensExpirados.size());

        for (TokenVerificacionEmail token : tokensExpirados) {
            Cliente cliente = token.getCliente();

            // Solo eliminar si el cliente NO ha verificado su email
            if (!cliente.getEmailVerificado()) {
                System.out.println("Eliminando usuario no verificado: " + cliente.getEmail());

                // Eliminar el token
                tokenRepository.delete(token);

                // Eliminar el cliente de la tabla cliente
                clienteRepository.delete(cliente);

                // Eliminar la persona asociada
                personaRepository.deleteById(cliente.getId());

                System.out.println("Usuario eliminado: " + cliente.getEmail());
            }
        }

        System.out.println("=== Limpieza completada ===");
    }
}
