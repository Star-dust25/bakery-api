import React, { useState } from "react";
import { FaWhatsapp } from "react-icons/fa";

const BotonWhatsApp = ({ ocultarBoton = false }) => {
  const [sobreBoton, establecerSobreBoton] = useState(false);

  // Número de WhatsApp
  const numeroTelefono = "51953844685";
  const mensaje = "Hola! Me gustaría hacer un pedido de postres";

  const urlWhatsapp = `https://wa.me/${numeroTelefono}?text=${encodeURIComponent(
    mensaje
  )}`;

  // Si ocultarBoton es true, no renderizar nada
  if (ocultarBoton) {
    return null;
  }

  return (
    <a
      href={urlWhatsapp}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-2 z-50 group"
      onMouseEnter={() => establecerSobreBoton(true)}
      onMouseLeave={() => establecerSobreBoton(false)}
    >
      {/* Botón principal */}
      <div
        className="flex items-center justify-center w-16 h-16 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110"
        style={{
          backgroundColor: "#25D366",
        }}
      >
        <FaWhatsapp className="text-white text-3xl" />
      </div>

      {/* Tooltip/Mensaje */}
      <div
        className={`absolute right-20 top-1/2 transform -translate-y-1/2 bg-white px-4 py-2 rounded-lg shadow-lg whitespace-nowrap transition-all duration-300 ${
          sobreBoton
            ? "opacity-100 translate-x-0"
            : "opacity-0 translate-x-4 pointer-events-none"
        }`}
        style={{
          borderLeft: "3px solid #25D366",
        }}
      >
        <p className="text-sm font-semibold text-gray-800">¿Necesitas ayuda?</p>
        <p className="text-xs text-gray-600">Chatea con nosotros</p>
      </div>
    </a>
  );
};

export default BotonWhatsApp;
