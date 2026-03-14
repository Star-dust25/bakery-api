import React from "react";
import { FiAlertTriangle } from "react-icons/fi";

const ConfirmModal = ({
  title = "¿Estás seguro?",
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  onConfirm,
  onCancel,
  confirmColor = "red",
}) => {
  const clasesColor = {
    red: {
      gradient: "linear-gradient(135deg, #ef4444, #dc2626)",
      hover: "0 8px 20px rgba(239, 68, 68, 0.4)",
    },
    orange: {
      gradient: "linear-gradient(135deg, #F4C430, #FFD700)",
      hover: "0 8px 20px rgba(244, 196, 48, 0.4)",
    },
    green: {
      gradient: "linear-gradient(135deg, #10b981, #059669)",
      hover: "0 8px 20px rgba(16, 185, 129, 0.4)",
    },
    blue: {
      gradient: "linear-gradient(135deg, #3b82f6, #2563eb)",
      hover: "0 8px 20px rgba(59, 130, 246, 0.4)",
    },
  };

  const colores = clasesColor[confirmColor] || clasesColor.red;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-[fadeIn_0.3s_ease-out]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 backdrop-blur-md"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.7)" }}
        onClick={onCancel}
      ></div>

      {/* Modal */}
      <div
        className="relative rounded-2xl shadow-2xl max-w-md w-full p-8 animate-[slideUp_0.3s_ease-out]"
        style={{ backgroundColor: "#2F2F2F" }}
      >
        {/* Título */}
        <h2 className="text-2xl font-bold text-center mb-4 text-white">
          {title}
        </h2>

        {/* Mensaje */}
        <p className="text-center mb-8 leading-relaxed text-gray-300">
          {message}
        </p>

        {/* Botones */}
        <div className="flex gap-4">
          <button
            onClick={onCancel}
            className="flex-1 py-3 px-6 rounded-xl text-base font-semibold transition-all duration-300"
            style={{ backgroundColor: "#444444", color: "#FFFFFF" }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#555555";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "#444444";
            }}
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 px-6 rounded-xl text-base font-semibold text-white shadow-lg transition-all duration-300"
            style={{
              background: colores.gradient,
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = "scale(1.02)";
              e.target.style.boxShadow = colores.hover;
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "scale(1)";
              e.target.style.boxShadow = "";
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
