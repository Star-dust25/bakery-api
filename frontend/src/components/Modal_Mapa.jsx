import { useEffect, useRef, useState } from "react";
import { FiX, FiMapPin, FiSearch } from "react-icons/fi";

const Modal_Mapa = ({ estaAbierto, alCerrar, alSeleccionarUbicacion }) => {
  const mapaRef = useRef(null);
  const [mapa, establecerMapa] = useState(null);
  const [marcador, establecerMarcador] = useState(null);
  const [geocoder, establecerGeocoder] = useState(null);
  const [ubicacionSeleccionada, establecerUbicacionSeleccionada] =
    useState(null);
  const [direccionFormateada, establecerDireccionFormateada] = useState("");
  const [buscando, establecerBuscando] = useState(false);

  // Coordenadas de la tienda (Piura, Perú)
  const COORDENADAS_TIENDA = {
    lat: -5.200596,
    lng: -80.633334,
  };

  // Bloquear scroll cuando el modal está abierto
  useEffect(() => {
    if (estaAbierto) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [estaAbierto]);

  useEffect(() => {
    if (!estaAbierto) return;

    // Esperar a que Google Maps esté cargado
    const inicializarMapa = () => {
      if (!window.google) {
        setTimeout(inicializarMapa, 100);
        return;
      }

      const mapaInstance = new window.google.maps.Map(mapaRef.current, {
        center: COORDENADAS_TIENDA,
        zoom: 13,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: false,
      });

      const geocoderInstance = new window.google.maps.Geocoder();
      establecerGeocoder(geocoderInstance);

      const marcadorInstance = new window.google.maps.Marker({
        map: mapaInstance,
        position: COORDENADAS_TIENDA,
        draggable: true,
        animation: window.google.maps.Animation.DROP,
      });

      // Evento al arrastrar el marcador
      marcadorInstance.addListener("dragend", (event) => {
        const nuevaUbicacion = {
          lat: event.latLng.lat(),
          lng: event.latLng.lng(),
        };
        establecerUbicacionSeleccionada(nuevaUbicacion);
        obtenerDireccion(nuevaUbicacion, geocoderInstance);
      });

      // Evento al hacer clic en el mapa
      mapaInstance.addListener("click", (event) => {
        const nuevaUbicacion = {
          lat: event.latLng.lat(),
          lng: event.latLng.lng(),
        };
        marcadorInstance.setPosition(nuevaUbicacion);
        establecerUbicacionSeleccionada(nuevaUbicacion);
        obtenerDireccion(nuevaUbicacion, geocoderInstance);
      });

      establecerMapa(mapaInstance);
      establecerMarcador(marcadorInstance);

      // Obtener dirección inicial
      obtenerDireccion(COORDENADAS_TIENDA, geocoderInstance);
      establecerUbicacionSeleccionada(COORDENADAS_TIENDA);
    };

    inicializarMapa();
  }, [estaAbierto]);

  const obtenerDireccion = (ubicacion, geocoderInstance) => {
    establecerBuscando(true);
    geocoderInstance.geocode({ location: ubicacion }, (resultados, estado) => {
      establecerBuscando(false);
      if (estado === "OK" && resultados[0]) {
        establecerDireccionFormateada(resultados[0].formatted_address);
      } else {
        establecerDireccionFormateada("No se pudo obtener la dirección");
      }
    });
  };

  const usarUbicacionActual = () => {
    if (!navigator.geolocation) {
      alert("La geolocalización no está disponible en este navegador");
      return;
    }

    establecerBuscando(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const ubicacion = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        mapa.setCenter(ubicacion);
        marcador.setPosition(ubicacion);
        establecerUbicacionSeleccionada(ubicacion);
        obtenerDireccion(ubicacion, geocoder);
      },
      (error) => {
        establecerBuscando(false);
        alert(
          "No se pudo obtener tu ubicación. Por favor, permite el acceso a la ubicación."
        );
        console.error("Error de geolocalización:", error);
      }
    );
  };

  const confirmarUbicacion = () => {
    if (ubicacionSeleccionada) {
      alSeleccionarUbicacion({
        latitud: ubicacionSeleccionada.lat,
        longitud: ubicacionSeleccionada.lng,
        direccion: direccionFormateada,
      });
      alCerrar();
    }
  };

  if (!estaAbierto) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div
        className="rounded-lg max-w-2xl w-full max-h-[85vh] overflow-hidden shadow-2xl"
        style={{ backgroundColor: "#1A1A1A" }}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center">
              <FiMapPin className="mr-2" style={{ color: "#F4C430" }} />
              Selecciona tu Ubicación
            </h2>
            <p className="text-gray-400 text-sm mt-1">
              Arrastra el marcador o haz clic en el mapa
            </p>
          </div>
        </div>
        {/* Contenido */}
        <div className="p-4 space-y-4">
          {/* Botón de ubicación actual */}
          <button
            onClick={usarUbicacionActual}
            disabled={buscando}
            className="w-full text-white font-bold py-2 px-4 rounded flex items-center justify-center transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: "#F4C430" }}
          >
            <FiMapPin className="mr-2" />
            {buscando ? "Obteniendo ubicación..." : "Usar mi ubicación actual"}
          </button>

          {/* Mapa */}
          <div
            ref={mapaRef}
            className="w-full h-64 rounded-lg border-2 border-gray-700"
          />

          {/* Dirección seleccionada */}
          {direccionFormateada && (
            <div className="bg-gray-700 p-4 rounded-lg">
              <div className="flex items-start">
                <FiSearch className="mt-1 mr-2" style={{ color: "#F4C430" }} />
                <div className="flex-1">
                  <p className="text-white font-medium">
                    Dirección seleccionada:
                  </p>
                  <p className="text-gray-300 text-sm mt-1">
                    {direccionFormateada}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
        {/* Footer */}
        <div className="flex justify-end space-x-3 p-4 border-t border-gray-700">
          <button
            onClick={alCerrar}
            className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded transition-colors"
          >
            Retroceder
          </button>
          <button
            onClick={confirmarUbicacion}
            disabled={!ubicacionSeleccionada || buscando}
            className="px-6 py-2 text-white font-bold rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ backgroundColor: "#F4C430" }}
          >
            Confirmar Ubicación
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal_Mapa;
