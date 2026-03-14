package com.postres.postres_tienda.validation;

import com.postres.postres_tienda.dto.request.ClienteRequest;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class ValidadorContraseñasCoinciden implements ConstraintValidator<ContraseñasCoinciden, ClienteRequest> {

    @Override
    public void initialize(ContraseñasCoinciden constraintAnnotation) {
    }

    @Override
    public boolean isValid(ClienteRequest request, ConstraintValidatorContext context) {
        if (request == null) {
            return true;
        }

        // Validar contraseñas de registro
        if (request.getPassword() != null && !request.getPassword().isEmpty()) {
            if (request.getConfirmPassword() == null) {
                return false;
            }
            return request.getPassword().equals(request.getConfirmPassword());
        }

        // Validar nueva contraseña (para cambio de contraseña)
        if (request.getNuevaPassword() != null && !request.getNuevaPassword().isEmpty()) {
            if (request.getConfirmarNuevaPassword() == null) {
                return false;
            }

            boolean isValid = request.getNuevaPassword().equals(request.getConfirmarNuevaPassword());

            if (!isValid) {
                context.disableDefaultConstraintViolation();
                context.buildConstraintViolationWithTemplate("Las contraseñas no coinciden")
                        .addPropertyNode("confirmarNuevaPassword")
                        .addConstraintViolation();
            }

            return isValid;
        }

        return true;
    }
}
