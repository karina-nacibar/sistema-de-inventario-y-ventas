import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

function Ventas() {

  const [productos, setProductos] = useState([]);
  const [productoId, setProductoId] = useState("");
  const [cantidad, setCantidad] = useState("");
  const [carrito, setCarrito] = useState([]);

  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    obtenerProductos();
  }, []);

  const obtenerProductos = async () => {
    try {
      const res = await api.get("/productos");
      setProductos(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  // =========================
  // AGREGAR AL CARRITO
  // =========================
  const agregarAlCarrito = () => {

    setMensaje("");
    setErrorMsg("");

    if (!productoId || !cantidad) {
      setErrorMsg("Completa todos los campos");
      return;
    }

    const producto = productos.find(
      (p) => p.id === parseInt(productoId)
    );

    if (!producto) {
      setErrorMsg("Producto no encontrado");
      return;
    }

    if (parseInt(cantidad) > producto.stock) {
      setErrorMsg("No hay suficiente stock");
      return;
    }

    const existe = carrito.find(
      (item) => item.producto_id === producto.id
    );

    if (existe) {

      const actualizado = carrito.map((item) =>
        item.producto_id === producto.id
          ? {
              ...item,
              cantidad: item.cantidad + parseInt(cantidad),
              subtotal: (item.cantidad + parseInt(cantidad)) * item.precio
            }
          : item
      );

      setCarrito(actualizado);

    } else {

      const nuevoProducto = {
        producto_id: producto.id,
        nombre: producto.nombre,
        cantidad: parseInt(cantidad),
        precio: producto.precio,
        subtotal: producto.precio * parseInt(cantidad)
      };

      setCarrito([...carrito, nuevoProducto]);
    }

    setProductoId("");
    setCantidad("");
  };

  const eliminarDelCarrito = (index) => {
    setCarrito(carrito.filter((_, i) => i !== index));
  };

  const total = carrito.reduce(
    (acc, item) => acc + item.subtotal,
    0
  );

  // =========================
  // REGISTRAR VENTA
  // =========================
  const registrarVenta = async () => {
    try {

      setMensaje("");
      setErrorMsg("");

      const productosVenta = carrito.map((item) => ({
        producto_id: item.producto_id,
        cantidad: item.cantidad
      }));

      await api.post("/ventas", { productos: productosVenta });

      setMensaje("✅ Venta registrada correctamente");

      setCarrito([]);
      obtenerProductos();

    } catch (error) {
      console.log(error);
      setErrorMsg("Error registrando venta");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold text-center mb-6">
        🛒 Ventas
      </h1>

      {/* MENSAJES */}
      {mensaje && (
        <p className="text-green-600 text-center mb-3">
          {mensaje}
        </p>
      )}

      {errorMsg && (
        <p className="text-red-600 text-center mb-3">
          {errorMsg}
        </p>
      )}

      {/* LINKS */}
      <div className="flex justify-center gap-4 mb-6">
        <Link className="text-blue-600 hover:underline" to="/productos">
          Productos
        </Link>

        <Link className="text-blue-600 hover:underline" to="/historial">
          Historial
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-6">

        {/* PRODUCTOS */}
        <div className="bg-white p-6 rounded-xl shadow">

          <h2 className="text-xl font-semibold mb-4">
            Agregar productos
          </h2>

          <select
            className="w-full border p-2 rounded mb-3"
            value={productoId}
            onChange={(e) => setProductoId(e.target.value)}
          >
            <option value="">Selecciona un producto</option>

            {productos.map((producto) => (
              <option key={producto.id} value={producto.id}>
                {producto.nombre} - Stock: {producto.stock}
              </option>
            ))}
          </select>

          <input
            className="w-full border p-2 rounded mb-3"
            type="number"
            placeholder="Cantidad"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
          />

          <button
            onClick={agregarAlCarrito}
            className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600"
          >
            Agregar al carrito
          </button>

        </div>

        {/* CARRITO */}
        <div className="bg-white p-6 rounded-xl shadow">

          <h2 className="text-xl font-semibold mb-4">
            🛒 Carrito
          </h2>

          {carrito.length === 0 && (
            <p className="text-gray-500">Carrito vacío</p>
          )}

          <div className="space-y-3 max-h-80 overflow-y-auto">

            {carrito.map((item, index) => (
              <div
                key={index}
                className="border p-3 rounded flex justify-between items-center"
              >

                <div>
                  <p className="font-semibold">{item.nombre}</p>
                  <p className="text-sm text-gray-500">
                    {item.cantidad} x ${item.precio}
                  </p>
                  <p className="text-sm font-bold">
                    ${item.subtotal}
                  </p>
                </div>

                <button
                  onClick={() => eliminarDelCarrito(index)}
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                >
                  X
                </button>

              </div>
            ))}

          </div>

          {/* TOTAL */}
          <div className="mt-4 border-t pt-4">

            <h3 className="text-xl font-bold">
              Total: ${total}
            </h3>

            {carrito.length > 0 && (
              <button
                onClick={registrarVenta}
                className="w-full mt-3 bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
              >
                Finalizar venta
              </button>
            )}

          </div>

        </div>

      </div>

    </div>
  );
}

export default Ventas;