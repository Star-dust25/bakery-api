import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FiX, FiShoppingCart, FiCheck } from "react-icons/fi";

const ModalCarrito = ({
  mostrar,
  alCerrar,
  producto,
  cantidad,
  precioTotal,
}) => {
  const navegar = useNavigate();

  // Bloquear scroll cuando el modal está abierto
  useEffect(() => {
    if (mostrar) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [mostrar]);

  if (!mostrar) return null;

  const irAComprar = async () => {
    if (
      !producto ||
      !producto.inventarios ||
      producto.inventarios.length === 0
    ) {
      alert("Producto no disponible");
      return;
    }

    const imagenPrincipal =
      producto.imagenPrincipal ||
      producto.imagenes?.find((img) => img.esPrincipal)?.urlImagen ||
      "/productos/default.jpg";

    // Preparar datos para compra directa (misma estructura que DetalleProducto)
    const compraDirecta = {
      producto: {
        id: producto.id,
        nombre: producto.nombre,
        descripcion: producto.descripcion || "",
        imagenUrl: imagenPrincipal,
        precioBase: producto.precioBase,
      },
      inventario: {
        id: producto.inventarios[0].id,
        tamano: producto.inventarios[0].tamano || null,
        forma: producto.inventarios[0].forma || null,
        precioAdicional: producto.inventarios[0].precioAdicional || 0,
      },
      cantidad: cantidad,
      precioUnitario:
        producto.precioBase + (producto.inventarios[0]?.precioAdicional || 0),
      precioTotal: precioTotal,
    };

    // Guardar en sessionStorage
    sessionStorage.setItem("compraDirecta", JSON.stringify(compraDirecta));

    alCerrar();
    navegar("/checkout");
  };

  const seguirComprando = () => {
    alCerrar();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0, 0, 0, 0.75)" }}
      onClick={alCerrar}
    >
      <div
        className="relative rounded-2xl p-8 max-w-md w-full shadow-2xl animate-fade-in"
        style={{ backgroundColor: "#2F2F2F" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botón cerrar */}
        <button
          onClick={alCerrar}
          className="absolute top-4 right-4 p-2 rounded-full transition-colors"
          style={{ backgroundColor: "#1A1A1A" }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.backgroundColor = "#3F3F3F")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.backgroundColor = "#1A1A1A")
          }
        >
          <FiX className="text-xl text-gray-400" />
        </button>

        {/* Icono de éxito */}
        <div className="flex justify-center mb-6">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center"
            style={{ backgroundColor: "#1A1A1A" }}
          >
            <FiCheck className="text-5xl" style={{ color: "#F4C430" }} />
          </div>
        </div>

        {/* Título */}
        <h2 className="text-2xl font-bold text-center text-white mb-2">
          Producto Agregado
        </h2>
        <p className="text-center text-gray-400 mb-6">
          Se agregó al carrito exitosamente
        </p>

        {/* Resumen del producto */}
        <div
          className="rounded-xl p-4 mb-6"
          style={{ backgroundColor: "#1A1A1A" }}
        >
          <div className="flex items-center gap-4">
            {producto?.imagenPrincipal && (
              <img
                src={producto.imagenPrincipal}
                alt={producto.nombre}
                className="w-20 h-20 object-cover rounded-lg"
              />
            )}
            <div className="flex-1">
              <h3 className="font-semibold text-white mb-1">
                {producto?.nombre}
              </h3>
              <p className="text-sm text-gray-400">Cantidad: {cantidad}</p>
              <p
                className="text-lg font-bold mt-1"
                style={{ color: "#F4C430" }}
              >
                S/ {precioTotal?.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex flex-col gap-3">
          <button
            onClick={irAComprar}
            className="w-full py-3 rounded-xl font-bold text-lg transition-all duration-300 flex items-center justify-center gap-2"
            style={{ backgroundColor: "#F4C430", color: "#000000" }}
            onMouseEnter={(e) => (e.target.style.backgroundColor = "#E6B865")}
            onMouseLeave={(e) => (e.target.style.backgroundColor = "#F4C430")}
          >
            <FiShoppingCart />
            Ir a comprar
          </button>
          <button
            onClick={seguirComprando}
            className="w-full py-3 rounded-xl font-bold text-lg transition-all duration-300"
            style={{
              backgroundColor: "#1A1A1A",
              color: "#F4C430",
              border: "2px solid #F4C430",
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#2F2F2F";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "#1A1A1A";
            }}
          >
            Seguir Comprando
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalCarrito;
