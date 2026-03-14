package com.postres.postres_tienda.validation;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

import java.time.LocalDate;

public class FechaNacimientoValidator implements ConstraintValidator<FechaNacimientoValida, LocalDate> {

    @Override
    public boolean isValid(LocalDate fecha, ConstraintValidatorContext context) {
        // Si la fecha es null, se considera válida (usar @NotNull para requerirla)
        if (fecha == null) {
            return true;
        }

        LocalDate hoy = LocalDate.now();
        LocalDate fechaMinima = hoy.minusYears(18);

        // Validar que no sea fecha futura
        if (fecha.isAfter(hoy)) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate("La fecha no puede ser futura")
                    .addConstraintViolation();
            return false;
        }

        // Validar que sea mayor de 18 años
        if (fecha.isAfter(fechaMinima)) {
            context.disableDefaultConstraintViolation();
            context.buildConstraintViolationWithTemplate("Debes ser mayor de 18 años")
                    .addConstraintViolation();
            return false;
        }
        return true;
    }
}
