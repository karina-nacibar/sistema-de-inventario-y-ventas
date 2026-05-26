import { useState } from "react";
import api from "../api/api";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/logo.png";

function Login() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const navigate = useNavigate();

  const iniciarSesion = async () => {
    try {
      setMensaje("");
      setErrorMsg("");

      const res = await api.post("/login", {
        correo: correo.trim(),
        password: password.trim(),
      });

      if (res.data.access_token) {
        localStorage.clear();
        localStorage.setItem("token", res.data.access_token);

        setMensaje("✅ Login exitoso");

        setTimeout(() => {
          navigate("/dashboard");
        }, 1000);
      } else {
        setErrorMsg("No se recibió token");
      }

    } catch (error) {
      setErrorMsg(
        error.response?.data?.error ||
        "Correo o contraseña incorrectos"
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      {/* CARD */}
      <div className="bg-white p-10 rounded-2xl shadow-lg w-80 text-center">

        {/* 🔥 LOGO DENTRO */}
        <img
          src={logo}
          alt="logo"
          className="w-16 mx-auto mb-3 drop-shadow-md"
        />

        <h1 className="text-2xl font-bold mb-5">
           Inventario <span className="text-blue-600">Pro</span>
        </h1>

        {/* MENSAJE OK */}
        {mensaje && (
          <p className="text-green-600 text-center mb-3">
            {mensaje}
          </p>
        )}

        {/* ERROR */}
        {errorMsg && (
          <p className="text-red-600 text-center mb-3">
            {errorMsg}
          </p>
        )}

        <input
          className="w-full p-2 border rounded mb-3"
          placeholder="correo"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />

        <input
          className="w-full p-2 border rounded mb-3"
          placeholder="contraseña"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          className="w-full bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
          onClick={iniciarSesion}
        >
          Iniciar sesión
        </button>

        <p className="text-center mt-4 text-sm">
          ¿No tienes cuenta?{" "}
          <Link
            to="/register"
            className="text-blue-600 hover:underline"
          >
            Crear cuenta
          </Link>
        </p>

      </div>

    </div>
  );
}

export default Login;