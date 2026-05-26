import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

function Navbar() {

  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const cerrarSesion = () => {
    localStorage.clear(); // importante para multiusuarios
    navigate("/");
  };

  return (
    <nav className="flex items-center justify-between px-6 py-3 bg-white border-b shadow-sm">

      {/* LOGO */}
      <div className="flex items-center gap-2">
        <img src={logo} alt="logo" className="w-10 h-10 object-contain" />
        <h1 className="text-xl font-bold text-gray-800">
          Inventario <span className="text-blue-600">Pro</span>
        </h1>
      </div>

      {/* LINKS */}
      <div className="flex gap-6 text-gray-700 font-medium">
        <Link to="/dashboard">Dashboard</Link>
        <Link className="hover:text-blue-600" to="/productos">Productos</Link>
        <Link className="hover:text-blue-600" to="/ventas">Ventas</Link>
        <Link className="hover:text-blue-600" to="/historial">Historial</Link>
        <Link className="hover:text-blue-600" to="/graficos">Gráficos</Link>
      </div>

      {/* USUARIO */}
      <div className="relative">

        <button
          onClick={() => setOpen(!open)}
          className="bg-gray-900 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          👤 Usuario ▼
        </button>

        {open && (
          <div className="absolute right-0 mt-2 w-40 bg-white border rounded-lg shadow-lg overflow-hidden">

            {/* PERFIL ELIMINADO */}

            <button
              className="w-full text-left px-4 py-2 hover:bg-red-100 text-red-600"
              onClick={cerrarSesion}
            >
              Cerrar sesión
            </button>

          </div>
        )}

      </div>

    </nav>
  );
}

export default Navbar;