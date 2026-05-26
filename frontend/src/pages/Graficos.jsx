import { useEffect, useState } from "react";
import api from "../api/api";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

import { Bar, Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function Graficos() {

  const [topProductos, setTopProductos] = useState([]);
  const [ventasDia, setVentasDia] = useState([]);

  useEffect(() => {
    obtenerDatos();
  }, []);

  const obtenerDatos = async () => {
    try {

      // 🔥 YA NO NECESITAS HEADERS (tu api ya mete el token)
      const res1 = await api.get("/ventas/reportes/productos-mas-vendidos");
      const res2 = await api.get("/ventas/reportes/ventas-por-dia");

      setTopProductos(res1.data);
      setVentasDia(res2.data);

    } catch (error) {
      console.log("ERROR GRAFICOS:", error);
    }
  };

  // 📦 PRODUCTOS
  const dataProductos = {
    labels: topProductos.map((p) => p.producto),
    datasets: [
      {
        label: "Productos vendidos",
        data: topProductos.map((p) => p.cantidad_vendida),
        backgroundColor: "rgba(54, 162, 235, 0.5)"
      }
    ]
  };

  // 📈 VENTAS POR DÍA
  const dataVentas = {
    labels: ventasDia.map((v) => v.dia),
    datasets: [
      {
        label: "Ventas ($)",
        data: ventasDia.map((v) => v.total),
        borderColor: "blue",
        backgroundColor: "rgba(0,0,255,0.2)",
        tension: 0.4
      }
    ]
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold text-center mb-6">
        📊 Gráficas de Ventas
      </h1>

      <div className="grid md:grid-cols-2 gap-6">

        {/* PRODUCTOS */}
        <div className="bg-white p-4 rounded-xl shadow">
          <h2 className="text-xl font-semibold mb-3">
            📦 Productos más vendidos
          </h2>

          {topProductos.length === 0 ? (
            <p>No hay datos</p>
          ) : (
            <Bar data={dataProductos} />
          )}
        </div>

        {/* VENTAS */}
        <div className="bg-white p-4 rounded-xl shadow">
          <h2 className="text-xl font-semibold mb-3">
            📈 Ventas por día
          </h2>

          {ventasDia.length === 0 ? (
            <p>No hay datos</p>
          ) : (
            <Line data={dataVentas} />
          )}
        </div>

      </div>

    </div>
  );
}

export default Graficos;