import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar_Cliente";
import Footer from "../components/Footer";
import {
  FiTruck,
  FiMapPin,
  FiDollarSign,
  FiClock,
  FiArrowLeft,
  FiPhone,
} from "react-icons/fi";

const DeliveryInfo = () => {
  const navegar = useNavigate();

  // Limpiar scroll guardado para que catálogo inicie en top
  useEffect(() => {
    sessionStorage.removeItem("catalogoScrollY");
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#1A1A1A" }}>
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 py-4 relative">
        {/* Botón Volver */}
        <button
          onClick={() => navegar(-1)}
          className="absolute top-6 left-6 bg-white/90 hover:bg-white p-3 rounded-full transition-all duration-200 shadow-lg z-10 flex items-center gap-2"
        >
          <FiArrowLeft className="text-xl text-gray-700" />
        </button>

        {/* Header */}
        <div className="text-center mb-1">
          <h1 className="text-5xl font-bold text-white mb-4">
            Información de <span style={{ color: "#F4C430" }}>Delivery</span>
          </h1>
        </div>

        {/* Sección: Cómo funciona */}
        <div
          className="rounded-2xl p-8 mb-8"
          style={{ backgroundColor: "#2F2F2F" }}
        >
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <FiMapPin style={{ color: "#F4C430" }} />
            ¿Cómo Calculamos el Costo de Envío?
          </h2>

          <div className="space-y-6 text-gray-300">
            <div
              className="p-6 rounded-xl"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
                <FiDollarSign style={{ color: "#F4C430" }} />
                Sistema de Tarifas
              </h3>
              <ul className="space-y-3 ml-6">
                <li className="flex items-start gap-2">
                  <span style={{ color: "#F4C430" }}>•</span>
                  <span>
                    <strong className="text-white">Tarifa base:</strong> S/ 5.00
                    (cubre los primeros 2 km)
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span style={{ color: "#F4C430" }}>•</span>
                  <span>
                    <strong className="text-white">Costo adicional:</strong> S/
                    0.70 por cada kilómetro adicional después de los primeros 2
                    km
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span style={{ color: "#F4C430" }}>•</span>
                  <span>
                    El cálculo se basa en la distancia en línea recta desde
                    nuestra tienda hasta tu ubicación
                  </span>
                </li>
              </ul>
            </div>

            <div
              className="p-6 rounded-xl"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <h3 className="text-xl font-bold text-white mb-3">
                Ejemplos de Costo
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div
                  className="p-4 rounded-lg text-center"
                  style={{
                    backgroundColor: "#2F2F2F",
                    borderLeft: "4px solid #F4C430",
                  }}
                >
                  <p className="text-gray-400 mb-2">Distancia: 1.5 km</p>
                  <p
                    className="text-2xl font-bold"
                    style={{ color: "#F4C430" }}
                  >
                    S/ 5.00
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Tarifa base (≤ 2 km)
                  </p>
                </div>
                <div
                  className="p-4 rounded-lg text-center"
                  style={{
                    backgroundColor: "#2F2F2F",
                    borderLeft: "4px solid #F4C430",
                  }}
                >
                  <p className="text-gray-400 mb-2">Distancia: 3 km</p>
                  <p
                    className="text-2xl font-bold"
                    style={{ color: "#F4C430" }}
                  >
                    S/ 5.70
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    5 + (1 km × 0.70)
                  </p>
                </div>
                <div
                  className="p-4 rounded-lg text-center"
                  style={{
                    backgroundColor: "#2F2F2F",
                    borderLeft: "4px solid #F4C430",
                  }}
                >
                  <p className="text-gray-400 mb-2">Distancia: 5 km</p>
                  <p
                    className="text-2xl font-bold"
                    style={{ color: "#F4C430" }}
                  >
                    S/ 7.10
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    5 + (3 km × 0.70)
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sección: Geolocalización y Mapa */}
        <div
          className="rounded-2xl p-8 mb-8"
          style={{ backgroundColor: "#2F2F2F" }}
        >
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <FiMapPin style={{ color: "#F4C430" }} />
            Selección de Ubicación con Mapa Interactivo
          </h2>

          <div className="space-y-6 text-gray-300">
            <p className="text-lg">
              Ofrecemos{" "}
              <strong className="text-white">dos opciones fáciles</strong> para
              seleccionar tu ubicación de entrega:
            </p>

            {/* Opción 1: GPS Automático */}
            <div
              className="p-6 rounded-xl"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span style={{ color: "#F4C430" }}>1.</span>
                Geolocalización GPS Automática
              </h3>
              <ol className="space-y-3 ml-6 list-decimal">
                <li>
                  Al hacer checkout, haz clic en el botón{" "}
                  <strong className="text-white">
                    "Usar mi ubicación actual"
                  </strong>
                </li>
                <li>
                  Tu navegador te pedirá permiso para acceder a tu ubicación -{" "}
                  <strong className="text-white">autoriza el permiso</strong>
                </li>
                <li>
                  Obtenemos automáticamente tu ubicación GPS con precisión
                </li>
                <li>
                  Calculamos la distancia desde nuestra tienda y mostramos el
                  costo de envío al instante
                </li>
              </ol>
            </div>

            {/* Opción 2: Mapa Interactivo */}
            <div
              className="p-6 rounded-xl"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span style={{ color: "#F4C430" }}>2.</span>
                Mapa Interactivo de Google Maps
              </h3>
              <ol className="space-y-3 ml-6 list-decimal">
                <li>
                  Haz clic en el botón{" "}
                  <strong className="text-white">"Seleccionar en mapa"</strong>
                </li>
                <li>
                  Se abrirá un{" "}
                  <strong className="text-white">
                    mapa interactivo de Google Maps
                  </strong>
                </li>
                <li>
                  Puedes{" "}
                  <strong className="text-white">
                    hacer zoom, mover el mapa y hacer clic
                  </strong>{" "}
                  en tu ubicación exacta
                </li>
                <li>
                  El sistema capturará automáticamente la dirección y las
                  coordenadas
                </li>
                <li>
                  Verás el{" "}
                  <strong className="text-white">
                    costo de envío calculado
                  </strong>{" "}
                  según la distancia seleccionada
                </li>
              </ol>

              <div
                className="mt-4 p-4 rounded-lg"
                style={{ backgroundColor: "#2F2F2F" }}
              >
                <p className="text-sm">
                  <strong className="text-white">Ventaja:</strong> El mapa te
                  permite seleccionar tu ubicación exacta con precisión
                  milimétrica, ideal si tu GPS no funciona o prefieres mayor
                  control sobre la ubicación.
                </p>
              </div>
            </div>

            <div
              className="p-4 rounded-lg mt-4"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <p className="text-sm">
                <strong className="text-white">Privacidad:</strong> Tu ubicación
                se usa únicamente para calcular el costo de envío y completar tu
                dirección de entrega. No almacenamos tu ubicación GPS de forma
                permanente.
              </p>
            </div>
          </div>
        </div>

        {/* Sección: Tiempo de entrega */}
        <div
          className="rounded-2xl p-8 mb-8"
          style={{ backgroundColor: "#2F2F2F" }}
        >
          <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
            <FiClock style={{ color: "#F4C430" }} />
            Tiempo de Entrega
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div
              className="p-6 rounded-xl"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <h3 className="text-xl font-bold text-white mb-3">Horarios</h3>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <strong className="text-white">Lunes a Viernes:</strong> 9:00
                  AM - 8:00 PM
                </li>
                <li>
                  <strong className="text-white">Sábados:</strong> 9:00 AM -
                  9:00 PM
                </li>
                <li>
                  <strong className="text-white">Domingos:</strong> 10:00 AM -
                  6:00 PM
                </li>
              </ul>
            </div>

            <div
              className="p-6 rounded-xl"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <h3 className="text-xl font-bold text-white mb-3">
                Tiempo Estimado
              </h3>
              <p className="text-gray-300 mb-4">
                Nuestro tiempo de entrega varía según la distancia:
              </p>
              <ul className="space-y-2 text-gray-300">
                <li>
                  <span style={{ color: "#F4C430" }}>•</span> Menos de 3 km:{" "}
                  <strong className="text-white">30-40 minutos</strong>
                </li>
                <li>
                  <span style={{ color: "#F4C430" }}>•</span> 3-5 km:{" "}
                  <strong className="text-white">40-50 minutos</strong>
                </li>
                <li>
                  <span style={{ color: "#F4C430" }}>•</span> Más de 5 km:{" "}
                  <strong className="text-white">50-60 minutos</strong>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Sección: Políticas */}
        <div
          className="rounded-2xl p-8 mb-8"
          style={{ backgroundColor: "#2F2F2F" }}
        >
          <h2 className="text-3xl font-bold text-white mb-6">
            Políticas de Entrega
          </h2>

          <div className="space-y-4 text-gray-300">
            <div
              className="p-4 rounded-lg"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <h3 className="text-lg font-bold text-white mb-2">
                Condiciones del Producto
              </h3>
              <p>
                Todos nuestros postres se entregan frescos y en excelentes
                condiciones. Utilizamos empaques especializados para garantizar
                que lleguen perfectos.
              </p>
            </div>

            <div
              className="p-4 rounded-lg"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <h3 className="text-lg font-bold text-white mb-2">
                Productos Refrigerados
              </h3>
              <p>
                Los postres que requieren refrigeración se mantienen a
                temperatura adecuada durante todo el trayecto con bolsas
                térmicas.
              </p>
            </div>

            <div
              className="p-4 rounded-lg"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <h3 className="text-lg font-bold text-white mb-2">
                Entrega en Puerta
              </h3>
              <p>
                Nuestro repartidor te contactará al llegar. Por favor, asegúrate
                de estar disponible para recibir tu pedido.
              </p>
            </div>

            <div
              className="p-4 rounded-lg"
              style={{ backgroundColor: "#1A1A1A" }}
            >
              <h3 className="text-lg font-bold text-white mb-2">
                Problemas con tu Pedido
              </h3>
              <p>
                Si hay algún problema con tu pedido, contáctanos de inmediato.
                Resolveremos cualquier inconveniente lo antes posible.
              </p>
            </div>
          </div>
        </div>

        {/* Contacto */}
        <div
          className="rounded-2xl p-8 text-center"
          style={{ backgroundColor: "#2F2F2F" }}
        >
          <FiPhone
            className="mx-auto mb-4"
            size={50}
            style={{ color: "#F4C430" }}
          />
          <h2 className="text-2xl font-bold text-white mb-4">
            ¿Tienes Preguntas sobre el Delivery?
          </h2>
          <p className="text-gray-300 mb-6">
            Estamos aquí para ayudarte. Contáctanos por WhatsApp para consultas
            sobre tu entrega.
          </p>
          <a
            href="https://wa.me/51953844685?text=Hola! Tengo una consulta sobre el delivery"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block px-8 py-4 rounded-full font-bold text-lg transition-all hover:scale-105"
            style={{
              background: "linear-gradient(to right, #F4C430, #FFD700)",
              color: "#000000",
            }}
          >
            Contactar por WhatsApp
          </a>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default DeliveryInfo;
