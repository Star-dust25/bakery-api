package com.postres.postres_tienda.validation;

import com.postres.postres_tienda.dto.request.ClienteRequest;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class ValidadorContraseñaDiferente implements ConstraintValidator<ContraseñaDiferente, ClienteRequest> {

    @Override
    public void initialize(ContraseñaDiferente constraintAnnotation) {
    }

    @Override
    public boolean isValid(ClienteRequest request, ConstraintValidatorContext context) {
        return true;
    }
}
