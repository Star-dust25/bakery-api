package com.postres.postres_tienda.validation;

import jakarta.validation.Constraint;
import jakarta.validation.Payload;
import java.lang.annotation.*;

@Target({ ElementType.TYPE })
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = ValidadorContraseñaDiferente.class)
@Documented
public @interface ContraseñaDiferente {
    String message() default "La nueva contraseña debe ser diferente a la actual";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};
}
