import { useEffect, useState, useRef } from "react";
import api from "../api/api";
import { Link } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

function HistorialVentas() {

  const [ventas, setVentas] = useState([]);
  const [ventaSeleccionada, setVentaSeleccionada] = useState(null);

  const facturaRef = useRef(); // 🔥 referencia para PDF

  useEffect(() => {
    obtenerVentas();
  }, []);

  const obtenerVentas = async () => {
    try {
      const res = await api.get("/ventas");

      if (Array.isArray(res.data)) {
        setVentas(res.data);
      } else {
        setVentas([]);
      }

    } catch (error) {
      if (error.response?.status === 401) {
        alert("Sesión expirada");
        localStorage.removeItem("token");
        window.location.href = "/";
      }
    }
  };

  const verDetalle = (venta) => {
    setVentaSeleccionada(venta);
  };

  // 🔥 PDF CORREGIDO
  const descargarPDF = async () => {
    try {

      const canvas = await html2canvas(facturaRef.current, {
        scale: 2,
        backgroundColor: "#ffffff"
      });

      const imgData = canvas.toDataURL("image/png");

      const pdf = new jsPDF("p", "mm", "a4");

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);

      pdf.save(`factura-${ventaSeleccionada.id}.pdf`);

    } catch (error) {
      console.log("ERROR PDF:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold text-center mb-6">
        🧾 Historial de Ventas
      </h1>

      <div className="text-center mb-4">
        <Link className="text-blue-600" to="/productos">
          Volver
        </Link>
      </div>

      <div className="grid md:grid-cols-2 gap-6">

        {/* LISTA */}
        <div className="bg-white p-4 rounded-xl shadow">

          <h2 className="text-xl font-semibold mb-4">
            Ventas
          </h2>

          {ventas.map((venta) => (
            <div key={venta.id} className="border p-3 rounded mb-3">

              <p className="font-bold">
                Venta #{venta.id}
              </p>

              <p>Total: ${venta.total}</p>

              <button
                onClick={() => verDetalle(venta)}
                className="mt-2 bg-blue-500 text-white px-3 py-1 rounded"
              >
                Ver detalle
              </button>

            </div>
          ))}

        </div>

        {/* DETALLE */}
        <div className="bg-white p-4 rounded-xl shadow">

          {!ventaSeleccionada && (
            <p className="text-gray-500">
              Selecciona una venta
            </p>
          )}

          {ventaSeleccionada && (
            <div>

              {/* 🔥 FACTURA PRO */}
              <div
                ref={facturaRef}
                className="p-6 border rounded-xl bg-white"
                style={{ color: "#000" }}
              >

                <div className="flex justify-between mb-4">

                  <div>
                    <h2
                      className="text-2xl font-bold"
                      style={{ color: "#2563eb" }}
                    >
                      Inventario Pro
                    </h2>
                    <p style={{ fontSize: "12px", color: "#555" }}>
                      Sistema de ventas
                    </p>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <p><b>Factura</b></p>
                    <p>#{ventaSeleccionada.id}</p>
                  </div>

                </div>

                <hr />

                <div className="mt-3">

                  {(ventaSeleccionada.detalles || []).map((p, i) => (
                    <div key={i} style={{ marginBottom: "8px" }}>

                      <p><b>{p.producto}</b></p>
                      <p style={{ fontSize: "12px" }}>
                        {p.cantidad} x ${p.precio_unitario}
                      </p>
                      <p>
                        Subtotal: <b>${p.subtotal}</b>
                      </p>

                    </div>
                  ))}

                </div>

                <hr className="mt-3" />

                <h3
                  className="text-xl font-bold mt-3"
                  style={{ color: "#16a34a" }}
                >
                  Total: ${ventaSeleccionada.total}
                </h3>

              </div>

              {/* BOTÓN */}
              <button
                onClick={descargarPDF}
                className="mt-4 w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
              >
                📄 Descargar PDF
              </button>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default HistorialVentas;