const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const { verifyToken } = require("./middleware/auth");

const app = express();
const SECRET = "1234";
const sseClients = [];

app.use(cors());
app.use(express.json());

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === "admin" && password === "1234") {
    const token = jwt.sign({ username }, SECRET);
    return res.json({ token });
  }
  res.status(401).json({ message: "Credenciales incorrectas" });
});

app.get('/', (req, res) => {
  res.json({ message: "Servidor corriendo en puerto 4000" });
});

app.get('/dashboard', verifyToken, (req, res) => {
  res.json({ message: `Bienvenido al dashboard, ${req.user.username}` });
});

// SSE: el frontend se suscribe aquí para recibir alertas en tiempo real
app.get('/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  sseClients.push(res);

  req.on('close', () => {
    const idx = sseClients.indexOf(res);
    if (idx !== -1) sseClients.splice(idx, 1);
  });
});

// Ruta atacante: recibe el token robado y notifica a todos los clientes SSE
app.get('/steal', (req, res) => {
  const token = req.query.token || "sin token";
  console.log("TOKEN ROBADO:", token);

  const payload = JSON.stringify({ token, at: new Date().toLocaleTimeString() });
  sseClients.forEach(client => client.write(`data: ${payload}\n\n`));

  res.json({ message: "Token recibido" });
});

app.listen(4000, () => {
  console.log("Servidor en http://localhost:4000");
});
