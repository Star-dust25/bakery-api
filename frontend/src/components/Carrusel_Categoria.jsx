import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import piesTartasImg from "../assets/pies-tartas-carrusel.png";
import pastelesTortasImg from "../assets/pastel-postres-carrusel.png";
import cupcakesMuffinsImg from "../assets/cupcake-muffin-carrusel.png";
import tortasChocolateImg from "../assets/torta-chocolate-carrusel.png";
import bocaditosDulcesImg from "../assets/bocaditos-dulces-carrusel.png";

const CarruselCategoria = () => {
  const navegar = useNavigate();
  const [indiceActual, establecerIndiceActual] = useState(0);

  // Categorías con imágenes locales - IDs deben coincidir con BD
  const categorias = [
    {
      id: 1,
      name: "PIES Y TARTAS",
      image: piesTartasImg,
      categoriaId: 1,
    },
    {
      id: 2,
      name: "TORTAS Y POSTRES",
      image: pastelesTortasImg,
      categoriaId: 2,
    },
    {
      id: 3,
      name: "CUPCAKES Y MUFFINS",
      image: cupcakesMuffinsImg,
      categoriaId: 3,
    },
    {
      id: 4,
      name: "TORTAS DE CHOCOLATE",
      image: tortasChocolateImg,
      categoriaId: 4,
    },
    {
      id: 5,
      name: "BOCADITOS Y DULCES",
      image: bocaditosDulcesImg,
      categoriaId: 5,
    },
  ];

  // Número de tarjetas visibles según el tamaño de pantalla
  const obtenerTarjetasVisibles = () => {
    if (typeof window !== "undefined") {
      if (window.innerWidth >= 1280) return 4; // xl
      if (window.innerWidth >= 1024) return 3; // lg
      if (window.innerWidth >= 768) return 2; // md
      return 1; // sm
    }
    return 3;
  };

  const [tarjetasVisibles, establecerTarjetasVisibles] = useState(
    obtenerTarjetasVisibles()
  );

  // Actualizar número de tarjetas visibles al cambiar tamaño de ventana
  React.useEffect(() => {
    const manejarRedimensionar = () => {
      establecerTarjetasVisibles(obtenerTarjetasVisibles());
    };

    window.addEventListener("resize", manejarRedimensionar);
    return () => window.removeEventListener("resize", manejarRedimensionar);
  }, []);

  // Navegación infinita: avanza de uno en uno
  const siguienteDiapositiva = () => {
    establecerIndiceActual((previo) => (previo + 1) % categorias.length);
  };

  const diapositivaAnterior = () => {
    establecerIndiceActual(
      (previo) => (previo - 1 + categorias.length) % categorias.length
    );
  };

  // Obtener las tarjetas visibles con wrap-around
  const obtenerCategoriasVisibles = () => {
    const visibles = [];
    for (let i = 0; i < tarjetasVisibles; i++) {
      visibles.push(categorias[(indiceActual + i) % categorias.length]);
    }
    return visibles;
  };

  return (
    <section
      className="py-16 animate-fade-in"
      style={{ backgroundColor: "#1A1A1A" }}
    >
      <div className="container mx-auto px-4 md:px-6">
        {/* Título */}
        <h2 className="text-4xl md:text-5xl font-bold text-center mb-12 text-white animate-slide-up">
          ¿Qué estás buscando <span style={{ color: "#F4C430" }}>hoy?</span>
        </h2>

        {/* Carrusel */}
        <div className="relative max-w-7xl mx-auto px-4 md:px-8">
          {/* Botón Anterior */}
          <button
            onClick={diapositivaAnterior}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 md:-translate-x-6 z-10 p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110"
            style={{
              backgroundColor: "#2F2F2F",
              color: "#F4C430",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#F4C430";
              e.currentTarget.style.color = "#000000";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#2F2F2F";
              e.currentTarget.style.color = "#F4C430";
            }}
          >
            <FiChevronLeft className="text-3xl" />
          </button>

          {/* Contenedor de tarjetas */}
          <div className="overflow-hidden px-2">
            <div className="flex gap-4 md:gap-6 transition-all duration-500 ease-out">
              {obtenerCategoriasVisibles().map((categoria, index) => (
                <div
                  key={`${categoria.id}-${index}`}
                  onClick={() =>
                    navegar(`/catalogo?categoria=${categoria.categoriaId}`)
                  }
                  className="flex-shrink-0 cursor-pointer group transition-all duration-500 ease-out"
                  style={{
                    width: `calc((100% - ${
                      (tarjetasVisibles - 1) * 1.5
                    }rem) / ${tarjetasVisibles})`,
                  }}
                >
                  <div className="flex flex-col space-y-4">
                    {/* Imagen sin overlay y sin box-shadow */}
                    <div className="relative overflow-hidden rounded-3xl transition-all duration-300">
                      <div className="relative aspect-[450/323] overflow-hidden rounded-3xl">
                        <img
                          src={categoria.image}
                          alt={categoria.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    </div>

                    {/* Texto debajo de la imagen */}
                    <h3 className="text-white font-bold text-xl md:text-2xl text-center transition-colors duration-300 group-hover:text-[#F4C430]">
                      {categoria.name}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Botón Siguiente */}
          <button
            onClick={siguienteDiapositiva}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 md:translate-x-6 z-10 p-3 rounded-full shadow-lg transition-all duration-300 hover:scale-110"
            style={{
              backgroundColor: "#2F2F2F",
              color: "#F4C430",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#F4C430";
              e.currentTarget.style.color = "#000000";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "#2F2F2F";
              e.currentTarget.style.color = "#F4C430";
            }}
          >
            <FiChevronRight className="text-3xl" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default CarruselCategoria;
