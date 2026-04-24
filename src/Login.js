import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./App.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    try {
      const res = await fetch("http://localhost:4000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      const text = await res.text();

      if (!res.ok) {
        setError("Credenciales incorrectas");
        return;
      }

      const data = JSON.parse(text);
      localStorage.setItem("token", data.token);
      navigate("/dashboard");
    } catch (err) {
      setError("No se pudo conectar con el servidor");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <span className="badge">⚡ Taller Full Stack Jorge Adan Soria</span>
        <h2>Iniciar sesión</h2>
        <p className="subtitle">Accede al panel de demostración</p>

        <label>Usuario</label>
        <input
          placeholder="admin"
          value={username}
          onChange={e => setUsername(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <label>Contraseña</label>
        <input
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        {error && (
          <p style={{ color: "#f85149", fontSize: "0.8rem", marginTop: "0.8rem" }}>
            ⚠ {error}
          </p>
        )}

        <button onClick={handleLogin}>Entrar</button>

        <p className="login-hint">
          Demo: <code>admin</code> / <code>1234</code>
        </p>
      </div>
    </div>
  );
}

export default Login;
