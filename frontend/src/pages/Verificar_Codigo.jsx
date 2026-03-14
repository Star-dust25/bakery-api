import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FiArrowLeft, FiCheckCircle } from "react-icons/fi";
import apiService from "../services/apiService";

const VerificarCodigo = () => {
  const navegar = useNavigate();
  const location = useLocation();
  const email = location.state?.email;

  const [codigo, establecerCodigo] = useState(["", "", "", "", "", ""]);
  const [cargando, establecerCargando] = useState(false);
  const [errorCodigo, establecerErrorCodigo] = useState("");
  const [mensajeExito, establecerMensajeExito] = useState("");
  const [tiempoEspera, establecerTiempoEspera] = useState(0);

  const inputsRef = useRef([]);
  const temporizadorRef = useRef(null);

  useEffect(() => {
    // Si no hay email, redirigir a olvidar contraseña
    if (!email) {
      navegar("/olvidar-contrasena");
    }
  }, [email, navegar]);

  // Efecto para el contador de tiempo de espera
  useEffect(() => {
    if (tiempoEspera > 0) {
      temporizadorRef.current = setInterval(() => {
        establecerTiempoEspera((prev) => {
          if (prev <= 1) {
            clearInterval(temporizadorRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(temporizadorRef.current);
    }
  }, [tiempoEspera]);

  // Limpiar temporizadores al desmontar
  useEffect(() => {
    return () => {
      if (temporizadorRef.current) {
        clearInterval(temporizadorRef.current);
      }
    };
  }, []);

  const manejarCambioCodigo = (index, valor) => {
    // Solo permitir números
    if (valor && !/^\d$/.test(valor)) {
      return;
    }

    const nuevoCodigo = [...codigo];
    nuevoCodigo[index] = valor;
    establecerCodigo(nuevoCodigo);
    establecerErrorCodigo("");

    // Auto-focus al siguiente input
    if (valor && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const manejarKeyDown = (index, e) => {
    // Backspace
    if (e.key === "Backspace" && !codigo[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const manejarPegar = (e) => {
    e.preventDefault();
    const textoPegado = e.clipboardData.getData("text").trim();

    // Verificar que sean 6 dígitos
    if (/^\d{6}$/.test(textoPegado)) {
      const nuevoCodigo = textoPegado.split("");
      establecerCodigo(nuevoCodigo);
      inputsRef.current[5]?.focus();
    }
  };
  const manejarEnvio = async (e) => {
    e.preventDefault();
    establecerCargando(true);
    establecerErrorCodigo("");

    // Validar que todos los dígitos estén completos
    const codigoCompleto = codigo.join("");
    if (codigoCompleto.length !== 6) {
      establecerErrorCodigo("Ingresa el código de 6 dígitos");
      establecerCargando(false);
      return;
    }

    try {
      const respuesta = await apiService.verificarCodigoRecuperacion(
        email,
        codigoCompleto
      );

      if (respuesta.success) {
        // Redirigir al componente de nueva contraseña
        navegar("/nueva-contrasena", {
          state: { email, codigo: codigoCompleto },
        });
      } else {
        establecerErrorCodigo(
          respuesta.message || "Código incorrecto. Inténtalo de nuevo."
        );
        // Limpiar código
        establecerCodigo(["", "", "", "", "", ""]);
        inputsRef.current[0]?.focus();
      }
    } catch (error) {
      establecerErrorCodigo("Error al verificar el código");
    } finally {
      establecerCargando(false);
    }
  };

  const reenviarCodigo = async () => {
    if (tiempoEspera > 0) {
      return; // No hacer nada si aún hay tiempo de espera
    }

    try {
      const respuesta = await apiService.solicitarRecuperacionPassword(email);
      if (respuesta.success) {
        // Mostrar mensaje de éxito por 3 segundos
        establecerMensajeExito("Código reenviado correctamente");
        setTimeout(() => {
          establecerMensajeExito("");
        }, 3000);

        // Iniciar contador de 30 segundos
        establecerTiempoEspera(30);
      } else {
        // Extraer el número de segundos del mensaje de error
        const match = respuesta.message.match(/esperar (\d+) segundos/);
        if (match) {
          const segundos = parseInt(match[1]);
          establecerTiempoEspera(segundos);
          establecerErrorCodigo(respuesta.message);
        } else {
          establecerErrorCodigo(
            respuesta.message || "Error al reenviar el código"
          );
        }
      }
    } catch (error) {
      establecerErrorCodigo("Error al reenviar el código");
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
          onClick={() => navegar("/olvidar-contrasena")}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
        >
          <FiArrowLeft className="h-5 w-5" />
          <span>Volver</span>
        </button>

        {/* Título */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Verificar Código
          </h1>
          <p className="text-gray-400">
            Ingresa el código de 6 dígitos enviado a
          </p>
          <p className="text-yellow-500 font-semibold mt-1">{email}</p>
        </div>

        {/* Formulario */}
        <form onSubmit={manejarEnvio} className="space-y-6">
          {/* Inputs de código */}
          <div>
            <div className="flex gap-3 justify-center">
              {codigo.map((digito, index) => (
                <input
                  key={index}
                  ref={(el) => (inputsRef.current[index] = el)}
                  type="text"
                  maxLength="1"
                  value={digito}
                  onChange={(e) => manejarCambioCodigo(index, e.target.value)}
                  onKeyDown={(e) => manejarKeyDown(index, e)}
                  onPaste={index === 0 ? manejarPegar : undefined}
                  className={`w-14 h-14 text-center text-2xl font-bold border-2 ${
                    errorCodigo ? "border-red-500" : "border-gray-700"
                  } rounded-lg text-white bg-gray-800 focus:outline-none focus:border-yellow-500 transition-all duration-300`}
                />
              ))}
            </div>
            {errorCodigo && (
              <p className="mt-3 text-sm text-red-500 text-center">
                {errorCodigo}
              </p>
            )}
          </div>

          {/* Botón Verificar */}
          <button
            type="submit"
            disabled={cargando}
            className="w-full py-4 px-6 rounded-xl font-bold text-xl text-black shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-102 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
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
                <span>Verificando...</span>
              </>
            ) : (
              <span>Verificar Código</span>
            )}
          </button>

          {/* Contador de tiempo de espera */}
          {tiempoEspera > 0 && (
            <div className="text-center">
              <p className="text-sm text-yellow-500">
                Espera {tiempoEspera} segundos antes de solicitar un nuevo
                código
              </p>
            </div>
          )}

          {/* Mensaje de éxito */}
          {mensajeExito && (
            <div className="flex items-center justify-center gap-2 p-3 bg-green-500/20 border border-green-500 rounded-lg animate-fade-in">
              <FiCheckCircle className="h-5 w-5 text-green-500" />
              <p className="text-sm text-green-500 font-medium">
                {mensajeExito}
              </p>
            </div>
          )}

          {/* Reenviar código */}
          <div className="text-center">
            <button
              type="button"
              onClick={reenviarCodigo}
              disabled={tiempoEspera > 0}
              className={`text-sm font-medium transition-colors ${
                tiempoEspera > 0
                  ? "text-gray-500 cursor-not-allowed"
                  : "text-yellow-500 hover:text-yellow-400"
              }`}
            >
              ¿No recibiste el código? Reenviar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default VerificarCodigo;
