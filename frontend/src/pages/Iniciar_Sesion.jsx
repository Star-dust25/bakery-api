import React, { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { FiMail, FiLock, FiEye, FiEyeOff, FiHome } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import apiService from "../services/apiService";
import ErrorModal from "../components/Modal_Error";

const IniciarSesion = () => {
  const navegar = useNavigate();
  const [searchParams] = useSearchParams();
  const [datosFormulario, establecerDatosFormulario] = useState({
    email: "",
    password: "",
  });
  const [mostrarPassword, establecerMostrarPassword] = useState(false);
  const [recordarme, establecerRecordarme] = useState(false);
  const [error, establecerError] = useState("");
  const [cargando, establecerCargando] = useState(false);

  // Cargar email guardado al montar el componente
  useEffect(() => {
    const emailGuardado = localStorage.getItem("emailRecordado");
    if (emailGuardado) {
      establecerDatosFormulario((previo) => ({
        ...previo,
        email: emailGuardado,
      }));
      establecerRecordarme(true);
    }

    // Verificar si hay error de OAuth2 en la URL
    const errorOAuth = searchParams.get("error");
    const mensajeError = searchParams.get("message");
    if (errorOAuth === "oauth" && mensajeError) {
      establecerError(decodeURIComponent(mensajeError));
    }
  }, [searchParams]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    establecerDatosFormulario((previo) => ({
      ...previo,
      [name]: value,
    }));
    if (error) establecerError("");
  };

  const manejarCambioRecordarme = (e) => {
    const estaActivado = e.target.checked;
    establecerRecordarme(estaActivado);

    // Si se desmarca, eliminar el email guardado
    if (!estaActivado) {
      localStorage.removeItem("emailRecordado");
    }
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    establecerError("");
    establecerCargando(true);

    try {
      const respuesta = await apiService.iniciarSesion(
        datosFormulario.email,
        datosFormulario.password
      );

      if (respuesta.success) {
        // Guardar email si "Recordarme" está activado
        if (recordarme) {
          localStorage.setItem("emailRecordado", datosFormulario.email);
        } else {
          localStorage.removeItem("emailRecordado");
        }

        // Forzar recarga para actualizar el Navbar
        window.location.href = "/";
      } else {
        establecerError(respuesta.message);
      }
    } catch (err) {
      establecerError("Error al iniciar sesión. Intenta nuevamente.");
    } finally {
      establecerCargando(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br flex items-center justify-center px-4 py-12 relative"
      style={{
        background: "linear-gradient(135deg, #000000, #1a1a1a, #000000)",
      }}
    >
      {/* Modal de error */}
      {error && (
        <ErrorModal message={error} onClose={() => establecerError("")} />
      )}

      {/* Botón inicio en esquina superior izquierda - más grande */}
      <button
        onClick={() => navegar("/")}
        className="absolute top-6 left-6 flex items-center gap-3 px-6 py-3 rounded-full shadow-lg transition-all duration-300 hover:scale-105"
        style={{ backgroundColor: "#F4C430", color: "#000000" }}
      >
        <FiHome className="text-2xl" />
        <span className="font-semibold text-lg">Inicio</span>
      </button>

      <div className="max-w-xl w-full">
        {/* Título principal - dos líneas en móvil */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white">
            <span className="block sm:inline">Inicia Sesion en </span>
            <span style={{ color: "#F4C430" }}>Artesano</span>
          </h1>
        </div>

        {/* Formulario */}
        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <form onSubmit={manejarEnvio} className="space-y-6">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-base font-medium text-gray-700 mb-3"
              >
                Correo Electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <FiMail className="h-6 w-6 text-gray-400" />
                </div>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={datosFormulario.email}
                  onChange={manejarCambio}
                  className="block w-full pl-14 pr-5 py-4 border-2 border-gray-200 rounded-xl text-lg bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white transition-all duration-300"
                  placeholder="ejemplo@gmail.com"
                  onFocus={(e) => (e.target.style.borderColor = "#F4C430")}
                  onBlur={(e) => (e.target.style.borderColor = "")}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-base font-medium text-gray-700 mb-3"
              >
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                  <FiLock className="h-6 w-6 text-gray-400" />
                </div>
                <input
                  type={mostrarPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={datosFormulario.password}
                  onChange={manejarCambio}
                  className="block w-full pl-14 pr-14 py-4 border-2 border-gray-200 rounded-xl text-lg bg-gray-50 placeholder-gray-400 focus:outline-none focus:bg-white transition-all duration-300"
                  placeholder="••••••••"
                  onFocus={(e) => (e.target.style.borderColor = "#F4C430")}
                  onBlur={(e) => (e.target.style.borderColor = "")}
                />
                <button
                  type="button"
                  onClick={() => establecerMostrarPassword(!mostrarPassword)}
                  className="absolute inset-y-0 right-0 pr-5 flex items-center"
                >
                  {mostrarPassword ? (
                    <FiEyeOff className="h-6 w-6 text-gray-400 hover:text-gray-600" />
                  ) : (
                    <FiEye className="h-6 w-6 text-gray-400 hover:text-gray-600" />
                  )}
                </button>
              </div>
            </div>

            {/* Recordar y Olvidé contraseña */}
            <div className="flex items-center justify-between pt-2">
              <div className="flex items-center">
                <input
                  id="remember"
                  name="remember"
                  type="checkbox"
                  checked={recordarme}
                  onChange={manejarCambioRecordarme}
                  className="h-5 w-5 rounded border-gray-300 focus:ring-2 cursor-pointer"
                  style={{ accentColor: "#F4C430" }}
                />
                <label
                  htmlFor="remember"
                  className="ml-3 block text-base text-gray-700 cursor-pointer"
                >
                  Recordarme
                </label>
              </div>

              <div className="text-base">
                <Link
                  to="/olvidar-contrasena"
                  className="font-medium hover:underline transition-colors duration-200"
                  style={{ color: "#F4C430" }}
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
            </div>

            {/* Botones */}
            <div className="grid grid-cols-2 gap-4">
              {/* Botón de submit */}
              <button
                type="submit"
                disabled={cargando}
                className="py-4 px-6 rounded-xl text-black font-semibold text-xl shadow-lg transition-all duration-300 hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                style={{
                  background: "linear-gradient(135deg, #F4C430, #FFD700)",
                }}
              >
                {cargando ? (
                  <span className="flex items-center justify-center">
                    <svg
                      className="animate-spin h-6 w-6 mr-3"
                      viewBox="0 0 24 24"
                    >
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
                    Iniciando...
                  </span>
                ) : (
                  "Iniciar Sesión"
                )}
              </button>

              {/* Botón Google */}
              <button
                type="button"
                onClick={() =>
                  (window.location.href =
                    "http://localhost:8080/oauth2/authorization/google")
                }
                className="py-4 px-6 rounded-xl font-semibold text-xl shadow-lg transition-all duration-300 hover:shadow-xl bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-50 flex items-center justify-center gap-3"
              >
                <FcGoogle className="text-2xl" />
                Google
              </button>
            </div>
          </form>

          {/* Registro */}
          <div className="mt-8 text-center">
            <p className="text-base text-gray-600">
              ¿No tienes una cuenta?{" "}
              <Link
                to="/registro"
                className="font-semibold hover:underline transition-colors duration-200"
                style={{ color: "#F4C430" }}
              >
                Regístrate aquí
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IniciarSesion;
