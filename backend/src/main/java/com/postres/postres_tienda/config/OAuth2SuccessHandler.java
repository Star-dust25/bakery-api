package com.postres.postres_tienda.config;

import com.postres.postres_tienda.model.Cliente;
import com.postres.postres_tienda.repository.ClienteRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

        private final ClienteRepository clienteRepository;

        @Override
        public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                        Authentication authentication) throws IOException {
                OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();
                String email = oauth2User.getAttribute("email");

                Cliente cliente = clienteRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Cliente no encontrado"));
                String targetUrl = UriComponentsBuilder.fromUriString("http://localhost:5173")
                                .queryParam("authSuccess", "true")
                                .queryParam("userId", cliente.getId())
                                .queryParam("email", URLEncoder.encode(cliente.getEmail(), StandardCharsets.UTF_8))
                                .queryParam("tipoPersona", cliente.getTipoPersona().name())
                                .build()
                                .toUriString();

                getRedirectStrategy().sendRedirect(request, response, targetUrl);
        }
}
