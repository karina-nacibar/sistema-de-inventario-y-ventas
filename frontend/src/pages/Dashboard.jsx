import { useEffect, useState } from "react";
import api from "../api/api";

export default function DashboardVentas() {

  const [estadisticas, setEstadisticas] = useState({
    ventas_hoy: 0,
    total_productos: 0,
    stock_bajo: 0,
  });

  const [ventas, setVentas] = useState([]);
  const [productosBajos, setProductosBajos] = useState([]);

  useEffect(() => {
    cargarDashboard();
  }, []);

  const cargarDashboard = async () => {
    try {
      const resProductos = await api.get("/productos");

      let resVentas = { data: [] };
      try {
        resVentas = await api.get("/ventas");
      } catch {}

      const productos = resProductos.data;
      const ventasData = resVentas.data;

      const bajos = productos.filter(
        (p) => p.stock <= p.stock_minimo
      );

      const hoy = new Date().toISOString().split("T")[0];

      const ventasHoy = ventasData.filter((v) =>
        v.fecha?.startsWith(hoy)
      );

      setEstadisticas({
        ventas_hoy: ventasHoy.length,
        total_productos: productos.length,
        stock_bajo: bajos.length,
      });

      setVentas(ventasData.slice(0, 5));
      setProductosBajos(bajos);

    } catch (error) {
      console.log("ERROR DASHBOARD:", error);
    }
  };

  const cards = [
    {
      titulo: "Ventas Hoy",
      valor: estadisticas.ventas_hoy,
    },
    {
      titulo: "Productos",
      valor: estadisticas.total_productos,
    },
    {
      titulo: "Stock Bajo",
      valor: estadisticas.stock_bajo,
    },
  ];

  return (
  <div className="min-h-screen bg-gray-100 p-6">

    {/* HEADER */}
    <div className="mb-8">
      <h1 className="text-4xl font-bold text-gray-800">
        Dashboard 📊
      </h1>
      <p className="text-gray-500">Sistema de Ventas</p>
    </div>

    {/* CARDS */}
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {cards.map((card, index) => (
        <div
          key={index}
          className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition"
        >
          <p className="text-gray-500 text-sm">
            {card.titulo}
          </p>
          <h2 className="text-3xl font-bold text-gray-800">
            {card.valor}
          </h2>
        </div>
      ))}
    </div>

    {/* ÚLTIMAS VENTAS */}
    <div className="bg-white p-6 rounded-2xl shadow-md mb-6">
      <h2 className="text-xl font-bold mb-4 text-gray-700">
        🛒 Últimas Ventas
      </h2>

      <div className="space-y-4">
        {ventas.map((v) => (
          <div
            key={v.id}
            className="p-4 border rounded-xl hover:bg-gray-50 transition"
          >

            <div className="text-gray-500 text-sm mb-2">
              {v.fecha}
            </div>

            {v.detalles?.map((d, i) => (
              <div key={i} className="text-gray-700">
                • {d.producto} - {d.cantidad} unidades
              </div>
            ))}

            <div className="text-green-600 font-bold mt-2">
              ${v.total}
            </div>

          </div>
        ))}
      </div>
    </div>

    {/* STOCK BAJO */}
    <div className="bg-white p-6 rounded-2xl shadow-md">
      <h2 className="text-xl font-bold mb-4 text-red-500">
        ⚠️ Productos Bajos
      </h2>

      <div className="space-y-3">
        {productosBajos.map((p) => (
          <div
            key={p.id}
            className="flex justify-between items-center bg-red-50 p-3 rounded-lg"
          >
            <span className="font-medium">
              {p.nombre}
            </span>
            <span className="text-red-600 font-bold">
              {p.stock}
            </span>
          </div>
        ))}
      </div>
    </div>

  </div>
);


}