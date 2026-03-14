package com.postres.postres_tienda.dto.request;

import com.postres.postres_tienda.validation.ContraseñasCoinciden;
import com.postres.postres_tienda.validation.ContraseñaDiferente;
import com.postres.postres_tienda.validation.FechaNacimientoValida;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

// DTO para solicitudes relacionadas con el cliente (registro, actualización, cambio de contraseña)
@Data
@NoArgsConstructor
@AllArgsConstructor
@ContraseñasCoinciden(groups = ClienteRequest.RegistroValidation.class)
@ContraseñaDiferente(groups = jakarta.validation.groups.Default.class)
public class ClienteRequest {

        public interface RegistroValidation {
        }

        public interface ActualizacionValidation {
        }

        // Credenciales (para registro e inicio de sesión)
        @NotBlank(message = "El email es obligatorio", groups = { RegistroValidation.class })
        @Email(message = "Formato de email inválido")
        @Pattern(regexp = "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{3,}$", message = "Ingresa un email válido (ej: usuario@gmail.com)", groups = {
                        RegistroValidation.class })
        @Size(max = 100, message = "El email es demasiado largo", groups = { RegistroValidation.class })
        private String email;

        @NotBlank(message = "La contraseña es obligatoria", groups = { RegistroValidation.class })
        @Size(min = 8, message = "Mínimo 8 caracteres", groups = { RegistroValidation.class,
                        ActualizacionValidation.class })
        @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#])[A-Za-z\\d@$!%*?&#]{8,}$", message = "Incluya al menos 8 caracteres, una mayúscula, número y símbolo", groups = {
                        RegistroValidation.class, ActualizacionValidation.class })
        private String password;

        private String confirmPassword;

        // Nombre de usuario (opcional, puede modificarse)
        @Size(max = 50, message = "El nombre de usuario es demasiado largo")
        private String nombreUsuario;

        // Fecha de nacimiento (opcional, con validación)
        @FechaNacimientoValida
        private LocalDate fechaNacimiento;

        // Nueva contraseña (para cambio de contraseña)
        @Size(min = 8, message = "Mínimo 8 caracteres")
        @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#])[A-Za-z\\d@$!%*?&#]{8,}$", message = "Debe incluir mayúscula, minúscula, número y símbolo")
        private String nuevaPassword;

        private String confirmarNuevaPassword;
}
