import { useState } from "react";
import api from "../api/api";
import { useNavigate, Link } from "react-router-dom";
import logo from "../assets/logo.png";

function Register() {

  const navigate = useNavigate();

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");

  // ✅ MENSAJES BONITOS
  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const registrar = async () => {
    try {
      setMensaje("");
      setErrorMsg("");

      await api.post("/register", {
        nombre,
        correo,
        password
      });

      // ✅ mensaje en pantalla (NO alert)
      setMensaje("✅ Cuenta creada correctamente");

      // redirige después de 1 segundo
      setTimeout(() => {
        navigate("/");
      }, 1000);

    } catch (error) {
      console.log(error);
      setErrorMsg("❌ Error al registrar usuario");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      <div className="bg-white p-10 rounded-2xl shadow-xl w-96 text-center">

        {/* LOGO */}
        <img
          src={logo}
          alt="logo"
          className="w-16 mx-auto mb-2 drop-shadow-md"
        />

        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Inventario <span className="text-blue-600">Pro</span>
        </h1>

        <h2 className="text-lg font-semibold mb-6">
          Crear Cuenta
        </h2>

        {/* ✅ MENSAJES */}
        {mensaje && (
          <p className="text-green-600 mb-3">
            {mensaje}
          </p>
        )}

        {errorMsg && (
          <p className="text-red-600 mb-3">
            {errorMsg}
          </p>
        )}

        {/* INPUTS */}
        <input
          className="w-full p-3 border rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Nombre completo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <input
          className="w-full p-3 border rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Correo electrónico"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />

        <input
          className="w-full p-3 border rounded-lg mb-5 focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Contraseña"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {/* BOTÓN */}
        <button
          onClick={registrar}
          className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition"
        >
          Crear cuenta
        </button>

        {/* LOGIN */}
        <p className="mt-5 text-sm text-gray-600">
          ¿Ya tienes cuenta?{" "}
          <Link
            to="/"
            className="text-blue-600 hover:underline font-medium"
          >
            Iniciar sesión
          </Link>
        </p>

      </div>

    </div>
  );
}

export default Register;