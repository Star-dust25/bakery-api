import React from "react";

const SuccessModal = ({ message, onClose, mostrar, mensaje, alCerrar }) => {
  // Compatibilidad con ambas formas de props
  const textoMensaje = mensaje || message;
  const funcionCerrar = alCerrar || onClose;

  // Si se usa la prop 'mostrar' y es false, no renderizar nada
  if (mostrar === false) {
    return null;
  }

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
        {/* Checkmark minimalista */}
        <div className="flex justify-center mb-6">
          <div className="relative">
            {/* Círculo con gradiente verde */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center shadow-lg">
              {/* SVG Checkmark */}
              <svg
                className="w-14 h-14 text-white"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
          </div>
        </div>

        {/* Título */}
        <h3 className="text-2xl font-bold text-white text-center mb-3">
          ¡Éxito!
        </h3>

        {/* Mensaje */}
        <p className="text-gray-300 text-center text-base leading-relaxed">
          {textoMensaje}
        </p>

        {/* Botón cerrar */}
        <button
          onClick={funcionCerrar}
          className="mt-6 w-full py-3 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          Continuar
        </button>
      </div>
    </div>
  );
};

export default SuccessModal;
