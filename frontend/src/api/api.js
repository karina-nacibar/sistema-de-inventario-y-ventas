import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

// 🔥 REQUEST (ya lo tienes bien)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  console.log("TOKEN ENVIADO:", token);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// 🔥 RESPONSE (ESTO TE FALTABA)
api.interceptors.response.use(
  (response) => response,
  (error) => {

    if (error.response?.status === 401) {
      console.log("TOKEN INVÁLIDO O EXPIRADO");

      // 🔥 limpiar sesión
      localStorage.removeItem("token");

      // 🔥 redirigir a login
      window.location.href = "/";
    }

    return Promise.reject(error);
  }
);

export default api;