import React, { useEffect } from "react";

const ErrorModal = ({ message, onClose, mostrar, mensaje, alCerrar }) => {
  // Compatibilidad con ambas formas de props
  const textoMensaje = mensaje || message;
  const funcionCerrar = alCerrar || onClose;

  // Si se usa la prop 'mostrar' y es false, no renderizar nada
  if (mostrar === false) {
    return null;
  }

  useEffect(() => {
    const temporizador = setTimeout(() => {
      funcionCerrar();
    }, 3000);

    return () => clearTimeout(temporizador);
  }, [funcionCerrar]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={funcionCerrar}
      />

      {/* Modal */}
      <div
        className="relative rounded-3xl shadow-2xl p-8 max-w-sm w-full animate-[fadeIn_0.5s_ease-out]"
        style={{ backgroundColor: "#2F2F2F" }}
      >
        {/* Ícono minimalista */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            {/* Círculo con gradiente */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center shadow-lg">
              {/* SVG Cara triste minimalista */}
              <svg
                className="w-14 h-14 text-white"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M16 16s-1.5-2-4-2-4 2-4 2" />
                <line x1="9" y1="9" x2="9.01" y2="9" />
                <line x1="15" y1="9" x2="15.01" y2="9" />
              </svg>
            </div>
          </div>
        </div>

        {/* Título */}
        <h3 className="text-2xl font-bold text-white text-center mb-3">
          ¡Oops!
        </h3>

        {/* Mensaje */}
        <p className="text-gray-300 text-center text-base leading-relaxed">
          {textoMensaje}
        </p>

        {/* Botón cerrar */}
        <button
          onClick={funcionCerrar}
          className="mt-6 w-full py-3 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          Entendido
        </button>
      </div>
    </div>
  );
};

export default ErrorModal;
