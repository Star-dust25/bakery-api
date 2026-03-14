import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiMail, FiArrowLeft } from "react-icons/fi";
import apiService from "../services/apiService";

const OlvidarContrasena = () => {
  const navegar = useNavigate();
  const [email, establecerEmail] = useState("");
  const [cargando, establecerCargando] = useState(false);
  const [errorEmail, establecerErrorEmail] = useState("");

  const manejarCambioEmail = (e) => {
    establecerEmail(e.target.value);
    if (errorEmail) {
      establecerErrorEmail("");
    }
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    establecerCargando(true);
    establecerErrorEmail("");

    // Validar email
    if (!email || email.trim() === "") {
      establecerErrorEmail("El email es obligatorio");
      establecerCargando(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      establecerErrorEmail("Formato de email inválido");
      establecerCargando(false);
      return;
    }

    try {
      const respuesta = await apiService.solicitarRecuperacionPassword(
        email.trim()
      );

      if (respuesta.success) {
        // Redirigir al componente de verificación de código
        navegar("/verificar-codigo", { state: { email: email.trim() } });
      } else {
        // Mostrar el error debajo del input de email
        establecerErrorEmail(
          respuesta.message ||
            "Este correo no está registrado en nuestro sistema"
        );
      }
    } catch (error) {
      establecerErrorEmail(
        "Error al procesar la solicitud. Intenta nuevamente."
      );
    } finally {
      establecerCargando(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{
        background: "linear-gradient(135deg, #000000, #1a1a1a, #000000)",
      }}
    >
      <div
        className="w-full max-w-md rounded-3xl shadow-2xl p-8"
        style={{ backgroundColor: "#1A1A1A" }}
      >
        {/* Botón volver */}
        <button
          onClick={() => navegar("/iniciar-sesion")}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
        >
          <FiArrowLeft className="h-5 w-5" />
          <span>Volver al inicio de sesión</span>
        </button>

        {/* Título */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            ¿Olvidaste tu contraseña?
          </h1>
          <p className="text-gray-400">
            Ingresa tu email y te enviaremos un código de verificación
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={manejarEnvio} className="space-y-6">
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-white mb-2"
            >
              Correo Electrónico
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <FiMail className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                id="email"
                value={email}
                onChange={manejarCambioEmail}
                className={`block w-full pl-12 pr-4 py-3 border-2 ${
                  errorEmail ? "border-red-500" : "border-gray-700"
                } rounded-lg text-base text-white bg-gray-800 placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-all duration-300`}
                placeholder="ejemplo@gmail.com"
              />
            </div>
            {errorEmail && (
              <p className="mt-2 text-sm text-red-500">{errorEmail}</p>
            )}
          </div>

          {/* Botón Enviar */}
          <button
            type="submit"
            disabled={cargando}
            className="w-full py-4 px-6 rounded-xl font-bold text-xl text-black shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-101 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
            style={{
              background: "linear-gradient(135deg, #F4C430, #FFD700)",
            }}
          >
            {cargando ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span>Enviando...</span>
              </>
            ) : (
              <span>Enviar Código</span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default OlvidarContrasena;
