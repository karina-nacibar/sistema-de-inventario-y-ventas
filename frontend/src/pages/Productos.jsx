import { useEffect, useState, useRef } from "react";
import api from "../api/api";

function Productos() {

  const [productos, setProductos] = useState([]);

  const [nombre, setNombre] = useState("");
  const [categoria, setCategoria] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");

  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [editando, setEditando] = useState(false);
  const [productoId, setProductoId] = useState(null);

  // 🔥 dropdown estado
  const [mostrarOpciones, setMostrarOpciones] = useState(false);
  const refCategoria = useRef();

  const categorias = [
    "Vegetales",
    "Frutas",
    "Cereales",
    "Lácteos",
    "Grasas",
    "Azúcares",
    "Otros"
  ];

  useEffect(() => {
    obtenerProductos();
  }, []);

  // 🔥 cerrar al hacer click afuera
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (refCategoria.current && !refCategoria.current.contains(e.target)) {
        setMostrarOpciones(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const obtenerProductos = async () => {
    try {
      const res = await api.get("/productos");
      setProductos(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const limpiarFormulario = () => {
    setNombre("");
    setCategoria("");
    setPrecio("");
    setStock("");
    setEditando(false);
    setProductoId(null);
  };

  const agregarProducto = async () => {
    try {
      setMensaje("");
      setErrorMsg("");

      await api.post("/productos", {
        nombre,
        categoria,
        descripcion: "Producto nuevo",
        codigo_barras: Date.now().toString(),
        precio: parseFloat(precio),
        stock: parseInt(stock),
        stock_minimo: 5,
        fecha_vencimiento: "2026-12-31"
      });

      setMensaje("✅ Producto agregado");

      obtenerProductos();
      limpiarFormulario();

    } catch (error) {
      console.log(error);
      setErrorMsg("Error al agregar producto");
    }
  };

  const eliminarProducto = async (id) => {
    try {
      setMensaje("");
      setErrorMsg("");

      await api.delete(`/productos/${id}`);

      setMensaje("🗑️ Producto eliminado");

      obtenerProductos();

    } catch (error) {
      console.log(error);
      setErrorMsg("Error al eliminar");
    }
  };

  const cargarProducto = (producto) => {
    setProductoId(producto.id);
    setNombre(producto.nombre);
    setCategoria(producto.categoria);
    setPrecio(producto.precio);
    setStock(producto.stock);
    setEditando(true);
  };

  const actualizarProducto = async () => {
    try {
      setMensaje("");
      setErrorMsg("");

      await api.put(`/productos/${productoId}`, {
        nombre,
        categoria,
        descripcion: "Producto actualizado",
        codigo_barras: Date.now().toString(),
        precio: parseFloat(precio),
        stock: parseInt(stock),
        stock_minimo: 5,
        fecha_vencimiento: "2026-12-31"
      });

      setMensaje("✏️ Producto actualizado");

      obtenerProductos();
      limpiarFormulario();

    } catch (error) {
      console.log(error);
      setErrorMsg("Error al actualizar");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold mb-6 text-center">
        Productos 🛒
      </h1>

      {mensaje && <p className="text-green-600 text-center mb-3">{mensaje}</p>}
      {errorMsg && <p className="text-red-600 text-center mb-3">{errorMsg}</p>}

      {/* FORM */}
      <div className="bg-white p-6 rounded-2xl shadow-md mb-6 max-w-2xl mx-auto">

        <h2 className="text-xl font-semibold mb-4">
          {editando ? "Editar producto" : "Agregar producto"}
        </h2>

        <div className="grid md:grid-cols-2 gap-3">

          <input
            className="border p-2 rounded"
            placeholder="Nombre"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />

          {/* 🔥 INPUT + DROPDOWN */}
          <div className="relative" ref={refCategoria}>

            <input
              className="border p-2 rounded w-full"
              placeholder="Categoría"
              value={categoria}
              onFocus={() => setMostrarOpciones(true)}
              onChange={(e) => setCategoria(e.target.value)}
            />

            {mostrarOpciones && (
              <div className="absolute top-full left-0 w-full bg-white border rounded shadow mt-1 z-10">

                {categorias.map((cat, i) => (
                  <div
                    key={i}
                    className="p-2 hover:bg-blue-100 cursor-pointer"
                    onClick={() => {
                      setCategoria(cat);
                      setMostrarOpciones(false);
                    }}
                  >
                    {cat}
                  </div>
                ))}

              </div>
            )}

          </div>

          <input
            className="border p-2 rounded"
            placeholder="Precio"
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
          />

          <input
            className="border p-2 rounded"
            placeholder="Stock"
            value={stock}
            onChange={(e) => setStock(e.target.value)}
          />

        </div>

        <button
          className="mt-4 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          onClick={editando ? actualizarProducto : agregarProducto}
        >
          {editando ? "Actualizar" : "Agregar"}
        </button>

      </div>

      {/* LISTA */}
      <div className="max-w-4xl mx-auto">

        <h2 className="text-xl font-semibold mb-4">
          Lista de productos
        </h2>

        <div className="grid gap-4">

          {productos.map((producto) => (
            <div
              key={producto.id}
              className="bg-white p-4 rounded-xl shadow flex justify-between items-center"
            >

              <div>
                <h3 className="font-bold text-lg">
                  {producto.nombre}
                </h3>

                <p className="text-gray-600">
                  Categoría: {producto.categoria}
                </p>

                <p className="text-gray-600">
                  Precio: ${producto.precio}
                </p>

                <p className="text-gray-600">
                  Stock: {producto.stock}
                </p>
              </div>

              <div className="flex gap-2">

                <button
                  className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600"
                  onClick={() => cargarProducto(producto)}
                >
                  Editar
                </button>

                <button
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                  onClick={() => eliminarProducto(producto.id)}
                >
                  Eliminar
                </button>

              </div>

            </div>
          ))}

        </div>
      </div>

    </div>
  );
}

export default Productos;