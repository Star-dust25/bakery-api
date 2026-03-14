package com.postres.postres_tienda.repository;

import com.postres.postres_tienda.model.Categoria;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CategoriaRepository extends JpaRepository<Categoria, Long> {

    // Buscar categoría por nombre (único)
    Optional<Categoria> findByNombre(String nombre);

    // Verificar si existe una categoría por nombre
    boolean existsByNombre(String nombre);
}
