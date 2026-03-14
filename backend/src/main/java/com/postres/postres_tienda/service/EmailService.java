package com.postres.postres_tienda.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    // Metodo vacio para enviar código de recuperación
    public void enviarCodigoRecuperacion(String destinatario, String codigo) throws MessagingException {
        MimeMessage mensaje = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mensaje, true, "UTF-8");

        helper.setTo(destinatario);
        helper.setSubject("Código de Recuperación de Contraseña - Tienda de Postres");

        String htmlContent = construirEmailRecuperacion(codigo);
        helper.setText(htmlContent, true);

        mailSender.send(mensaje);
    }

    // Metodo general para enviar email
    public void enviarEmail(String destinatario, String asunto, String contenidoHtml) {
        try {
            MimeMessage mensaje = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensaje, true, "UTF-8");

            helper.setTo(destinatario);
            helper.setSubject(asunto);
            helper.setText(contenidoHtml, true);

            mailSender.send(mensaje);

            System.out.println("Email enviado exitosamente a: " + destinatario);
        } catch (MessagingException e) {
            System.err.println("Error al enviar email: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Error al enviar email: " + e.getMessage(), e);
        }
    }

    // Construir contenido HTML para email de recuperación
    private String construirEmailRecuperacion(String codigo) {
        return "<!DOCTYPE html>" +
                "<html lang='es'>" +
                "<head>" +
                "    <meta charset='UTF-8'>" +
                "    <meta name='viewport' content='width=device-width, initial-scale=1.0'>" +
                "    <title>Código de Recuperación</title>" +
                "</head>" +
                "<body style='margin: 0; padding: 0; font-family: Arial, sans-serif; background: linear-gradient(135deg, #000000, #1a1a1a);'>"
                +
                "    <table role='presentation' style='width: 100%; border-collapse: collapse;'>" +
                "        <tr>" +
                "            <td style='padding: 40px 0; text-align: center;'>" +
                "                <table role='presentation' style='width: 600px; margin: 0 auto; background-color: #1A1A1A; border-radius: 24px; box-shadow: 0 10px 40px rgba(0,0,0,0.5);'>"
                +
                "                    <!-- Header -->" +
                "                    <tr>" +
                "                        <td style='padding: 40px 40px 20px; text-align: center; border-bottom: 4px solid #F4C430;'>"
                +
                "                            <h1 style='color: #F4C430; margin: 0; font-size: 32px; font-weight: bold;'>Tienda de Postres</h1>"
                +
                "                        </td>" +
                "                    </tr>" +
                "                    <!-- Body -->" +
                "                    <tr>" +
                "                        <td style='padding: 40px;'>" +
                "                            <h2 style='color: #FFFFFF; margin: 0 0 20px; font-size: 24px;'>Recuperación de Contraseña</h2>"
                +
                "                            <p style='color: #B0B0B0; font-size: 16px; line-height: 1.6; margin: 0 0 30px;'>"
                +
                "                                Has solicitado recuperar tu contraseña. Utiliza el siguiente código de 6 dígitos para continuar con el proceso:"
                +
                "                            </p>" +
                "                            <!-- Código -->" +
                "                            <div style='background: linear-gradient(135deg, #F4C430, #FFD700); padding: 20px; border-radius: 12px; margin: 30px 0;'>"
                +
                "                                <p style='color: #000000; font-size: 40px; font-weight: bold; letter-spacing: 8px; margin: 0; font-family: monospace;'>"
                +
                codigo +
                "                                </p>" +
                "                            </div>" +
                "                            <p style='color: #B0B0B0; font-size: 14px; line-height: 1.6; margin: 20px 0 0;'>"
                +
                "                                <strong style='color: #F4C430;'>Importante:</strong><br>" +
                "                                • Este código es válido por 15 minutos<br>" +
                "                                • No compartas este código con nadie<br>" +
                "                                • Si no solicitaste este código, ignora este email" +
                "                            </p>" +
                "                        </td>" +
                "                    </tr>" +
                "                    <!-- Footer -->" +
                "                    <tr>" +
                "                        <td style='padding: 30px 40px; background-color: #0F0F0F; border-radius: 0 0 24px 24px;'>"
                +
                "                            <p style='color: #808080; font-size: 12px; margin: 0; text-align: center;'>"
                +
                "                                © 2025 Tienda de Postres. Todos los derechos reservados.<br>" +
                "                                Este es un email automático, por favor no respondas a este mensaje." +
                "                            </p>" +
                "                        </td>" +
                "                    </tr>" +
                "                </table>" +
                "            </td>" +
                "        </tr>" +
                "    </table>" +
                "</body>" +
                "</html>";
    }
}
