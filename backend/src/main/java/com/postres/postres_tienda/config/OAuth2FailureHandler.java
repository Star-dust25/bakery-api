package com.postres.postres_tienda.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationFailureHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
public class OAuth2FailureHandler extends SimpleUrlAuthenticationFailureHandler {

    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response,
            AuthenticationException exception) throws IOException {

        String targetUrl;

        if (exception instanceof OAuth2AuthenticationException) {
            OAuth2AuthenticationException oauth2Exception = (OAuth2AuthenticationException) exception;
            String errorMessage = oauth2Exception.getMessage();

            if (errorMessage != null && errorMessage.contains("ya está registrado")) {
                targetUrl = UriComponentsBuilder.fromUriString("http://localhost:5173/iniciar-sesion")
                        .queryParam("error", "oauth")
                        .queryParam("message", URLEncoder.encode(errorMessage, StandardCharsets.UTF_8))
                        .build()
                        .toUriString();
            } else {

                targetUrl = "http://localhost:5173/iniciar-sesion";
            }
        } else {
            targetUrl = "http://localhost:5173/iniciar-sesion";
        }

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
