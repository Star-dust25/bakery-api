import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FiCheckCircle, FiXCircle } from "react-icons/fi";
import apiService from "../services/apiService";

const Verificacion_Email_Exito = () => {
  const { token } = useParams();
  const [estado, establecerEstado] = useState("verificando"); // verificando | exito | error
  const [mensaje, establecerMensaje] = useState("");

  useEffect(() => {
    verificarToken();
  }, [token]);

  const verificarToken = async () => {
    try {
      const respuesta = await apiService.verificarEmail(token);

      if (respuesta.success) {
        establecerEstado("exito");
        establecerMensaje(respuesta.message || "Email verificado exitosamente");
      } else {
        establecerEstado("error");
        establecerMensaje(
          respuesta.message ||
            "No se pudo verificar tu email. El enlace puede haber expirado."
        );
      }
    } catch (error) {
      establecerEstado("error");
      establecerMensaje(
        "Ocurrió un error al verificar tu email. Por favor, intenta nuevamente."
      );
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{
        background: "linear-gradient(135deg, #1A1A1A 0%, #2D2D2D 100%)",
      }}
    >
      <div
        className="w-full max-w-md p-8 rounded-2xl shadow-2xl text-center"
        style={{ backgroundColor: "#2D2D2D" }}
      >
        {/* Estado: Verificando */}
        {estado === "verificando" && (
          <>
            <div className="mb-6">
              <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-t-transparent border-[#F4C430]"></div>
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">
              Verificando tu email...
            </h2>
            <p className="text-gray-400">Por favor espera un momento</p>
          </>
        )}

        {/* Estado: Éxito */}
        {estado === "exito" && (
          <>
            <div className="mb-6">
              <FiCheckCircle
                className="mx-auto"
                size={80}
                style={{ color: "#4CAF50" }}
              />
            </div>
            <h2
              className="text-3xl font-bold mb-4"
              style={{ color: "#F4C430" }}
            >
              ¡Registro Confirmado!
            </h2>
            <p className="text-white text-lg mb-2">
              Hemos confirmado tu registro correctamente
            </p>
            <p className="text-gray-300 mb-8">
              Ahora puedes iniciar sesión normalmente con tus credenciales
            </p>

            <div
              className="p-4 rounded-lg mb-8"
              style={{
                backgroundColor: "#1A1A1A",
                border: "1px solid #F4C430",
              }}
            >
              <p className="text-sm text-gray-300">
                <strong style={{ color: "#F4C430" }}>
                  ✓ Email verificado:
                </strong>
                <br />
                Tu cuenta está lista para usar
              </p>
            </div>

            <Link
              to="/iniciar-sesion"
              className="inline-block w-full py-3 px-6 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
              style={{
                background: "linear-gradient(135deg, #F4C430 0%, #FFD700 100%)",
                color: "#1A1A1A",
              }}
            >
              Ir a Iniciar Sesión
            </Link>
          </>
        )}

        {/* Estado: Error */}
        {estado === "error" && (
          <>
            <div className="mb-6">
              <FiXCircle
                className="mx-auto"
                size={80}
                style={{ color: "#F44336" }}
              />
            </div>
            <h2
              className="text-3xl font-bold mb-4"
              style={{ color: "#F44336" }}
            >
              Error de Verificación
            </h2>
            <p className="text-white text-lg mb-8">{mensaje}</p>

            <div
              className="p-4 rounded-lg mb-8"
              style={{
                backgroundColor: "#1A1A1A",
                border: "1px solid #F44336",
              }}
            >
              <p className="text-sm text-gray-300">
                <strong style={{ color: "#F44336" }}>Posibles causas:</strong>
                <br />• El enlace ha expirado (válido por 24 horas)
                <br />• El enlace ya fue utilizado
                <br />• El enlace es inválido
              </p>
            </div>

            <div className="space-y-3">
              <Link
                to="/registro"
                className="inline-block w-full py-3 px-6 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-xl"
                style={{
                  background:
                    "linear-gradient(135deg, #F4C430 0%, #FFD700 100%)",
                  color: "#1A1A1A",
                }}
              >
                Registrarse Nuevamente
              </Link>

              <Link
                to="/iniciar-sesion"
                className="inline-block w-full py-3 px-6 rounded-full font-bold text-lg transition-all duration-300 border-2"
                style={{
                  borderColor: "#F4C430",
                  color: "#F4C430",
                  backgroundColor: "transparent",
                }}
              >
                Iniciar Sesión
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Verificacion_Email_Exito;
