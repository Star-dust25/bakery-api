import React from "react";
import { Link } from "react-router-dom";
import {
  FiFacebook,
  FiInstagram,
  FiMail,
  FiPhone,
  FiMapPin,
  FiClock,
} from "react-icons/fi";
import { FaTiktok } from "react-icons/fa";
import { RiCakeLine } from "react-icons/ri";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      className="text-white border-t-2"
      style={{ backgroundColor: "#1A1A1A", borderColor: "#F4C430" }}
    >
      {/* Sección principal del footer */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Columna 1: Sobre nosotros */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <img
                src="/logo/logo-artesano.jpeg"
                alt="Logo Artesano"
                className="h-12 w-auto object-contain"
              />
              <h3 className="text-2xl font-bold text-white">
                <span style={{ color: "#F4C430" }}>Artesano</span>
              </h3>
            </div>
            <p className="text-sm leading-relaxed">
              Dulzura hecha en casa. Postres artesanales preparados con amor y
              dedicación para endulzar tus momentos especiales.
            </p>
            <div className="flex space-x-4 pt-2">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full transition-all duration-300 hover:scale-110"
                style={{ backgroundColor: "#F4C430" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = "#FFD700")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "#F4C430")
                }
              >
                <FiFacebook className="text-black text-lg" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full transition-all duration-300 hover:scale-110"
                style={{ backgroundColor: "#F4C430" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = "#FFD700")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "#F4C430")
                }
              >
                <FiInstagram className="text-black text-lg" />
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-full transition-all duration-300 hover:scale-110"
                style={{ backgroundColor: "#F4C430" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = "#FFD700")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "#F4C430")
                }
              >
                <FaTiktok className="text-black text-lg" />
              </a>
            </div>
          </div>

          {/* Columna 2: Enlaces rápidos */}
          <div className="space-y-4">
            <h4
              className="text-lg font-bold text-white border-b-2 pb-2 inline-block"
              style={{ borderColor: "#F4C430" }}
            >
              Enlaces Rápidos
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/catalogo"
                  onClick={() => window.scrollTo(0, 0)}
                  className="text-sm hover:pl-2 transition-all duration-300 flex items-center group"
                >
                  <span
                    className="w-0 group-hover:w-2 h-0.5 mr-0 group-hover:mr-2 transition-all duration-300"
                    style={{ backgroundColor: "#F4C430" }}
                  ></span>
                  <span className="group-hover:text-white">Catálogo</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/perfil-cliente"
                  onClick={() => window.scrollTo(0, 0)}
                  className="text-sm hover:pl-2 transition-all duration-300 flex items-center group"
                >
                  <span
                    className="w-0 group-hover:w-2 h-0.5 mr-0 group-hover:mr-2 transition-all duration-300"
                    style={{ backgroundColor: "#F4C430" }}
                  ></span>
                  <span className="group-hover:text-white">Mi Perfil</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/mis-pedidos"
                  onClick={() => window.scrollTo(0, 0)}
                  className="text-sm hover:pl-2 transition-all duration-300 flex items-center group"
                >
                  <span
                    className="w-0 group-hover:w-2 h-0.5 mr-0 group-hover:mr-2 transition-all duration-300"
                    style={{ backgroundColor: "#F4C430" }}
                  ></span>
                  <span className="group-hover:text-white">Mis Pedidos</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/delivery-info"
                  onClick={() => window.scrollTo(0, 0)}
                  className="text-sm hover:pl-2 transition-all duration-300 flex items-center group"
                >
                  <span
                    className="w-0 group-hover:w-2 h-0.5 mr-0 group-hover:mr-2 transition-all duration-300"
                    style={{ backgroundColor: "#F4C430" }}
                  ></span>
                  <span className="group-hover:text-white">Delivery</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Categorías */}
          <div className="space-y-4">
            <h4
              className="text-lg font-bold text-white border-b-2 pb-2 inline-block"
              style={{ borderColor: "#F4C430" }}
            >
              Categorías
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/catalogo?categoria=1"
                  onClick={() => window.scrollTo(0, 0)}
                  className="text-sm hover:pl-2 transition-all duration-300 flex items-center group"
                >
                  <span
                    className="w-0 group-hover:w-2 h-0.5 mr-0 group-hover:mr-2 transition-all duration-300"
                    style={{ backgroundColor: "#F4C430" }}
                  ></span>
                  <span className="group-hover:text-white">Pies y Tartas</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/catalogo?categoria=4"
                  onClick={() => window.scrollTo(0, 0)}
                  className="text-sm hover:pl-2 transition-all duration-300 flex items-center group"
                >
                  <span
                    className="w-0 group-hover:w-2 h-0.5 mr-0 group-hover:mr-2 transition-all duration-300"
                    style={{ backgroundColor: "#F4C430" }}
                  ></span>
                  <span className="group-hover:text-white">
                    Tortas de Chocolate
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  to="/catalogo?categoria=3"
                  onClick={() => window.scrollTo(0, 0)}
                  className="text-sm hover:pl-2 transition-all duration-300 flex items-center group"
                >
                  <span
                    className="w-0 group-hover:w-2 h-0.5 mr-0 group-hover:mr-2 transition-all duration-300"
                    style={{ backgroundColor: "#F4C430" }}
                  ></span>
                  <span className="group-hover:text-white">
                    Cupcakes & Muffins
                  </span>
                </Link>
              </li>
              <li>
                <Link
                  to="/catalogo?categoria=5"
                  onClick={() => window.scrollTo(0, 0)}
                  className="text-sm hover:pl-2 transition-all duration-300 flex items-center group"
                >
                  <span
                    className="w-0 group-hover:w-2 h-0.5 mr-0 group-hover:mr-2 transition-all duration-300"
                    style={{ backgroundColor: "#F4C430" }}
                  ></span>
                  <span className="group-hover:text-white">
                    Bocaditos y Dulces
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 4: Contacto */}
          <div className="space-y-4">
            <h4
              className="text-lg font-bold text-white border-b-2 pb-2 inline-block"
              style={{ borderColor: "#F4C430" }}
            >
              Contáctanos
            </h4>
            <ul className="space-y-3">
              <li className="flex items-start space-x-3 text-sm">
                <FiMapPin
                  className="text-xl mt-0.5 flex-shrink-0"
                  style={{ color: "#F4C430" }}
                />
                <a
                  href="https://maps.app.goo.gl/31yNREKdjcJcamzt6"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:opacity-80 transition-opacity"
                >
                  Ver ubicación en Google Maps
                </a>
              </li>
              <li className="flex items-center space-x-3 text-sm">
                <FiPhone className="text-xl" style={{ color: "#F4C430" }} />
                <a href="tel:+51953844685" className="hover:opacity-80">
                  +51 953 844 685
                </a>
              </li>
              <li className="flex items-center space-x-3 text-sm">
                <FiMail className="text-xl" style={{ color: "#F4C430" }} />
                <a
                  href="mailto:dgarciaespinoza13@gmail.com"
                  className="hover:opacity-80"
                >
                  dgarciaespinoza13@gmail.com
                </a>
              </li>
              <li className="flex items-start space-x-3 text-sm">
                <FiClock
                  className="text-xl mt-0.5"
                  style={{ color: "#F4C430" }}
                />
                <div>
                  <p>Lun - Sáb: 9:00 AM - 8:00 PM</p>
                  <p>Domingo: 10:00 AM - 6:00 PM</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Barra inferior */}
      <div className="border-t-2" style={{ borderColor: "#F4C430" }}>
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-sm text-white">
              © {currentYear} <span style={{ color: "#F4C430" }}>Artesano</span>
              . Todos los derechos reservados.
            </p>
            <div className="flex space-x-6 text-sm">
              <Link
                to="/terminos"
                className="text-white hover:opacity-80 transition-colors duration-300"
                style={{ color: "#F4C430" }}
              >
                Términos y Condiciones
              </Link>
              <Link
                to="/privacidad"
                className="text-white hover:opacity-80 transition-colors duration-300"
                style={{ color: "#F4C430" }}
              >
                Política de Privacidad
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Decoración de onda superior */}
      <div className="absolute bottom-full left-0 right-0 h-16 overflow-hidden">
        <svg
          className="absolute bottom-0 w-full h-16"
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
        >
          <path
            d="M0,0 C150,100 350,0 600,50 C850,100 1050,0 1200,50 L1200,120 L0,120 Z"
            fill="#111827"
            opacity="0.3"
          />
        </svg>
      </div>
    </footer>
  );
};

export default Footer;
