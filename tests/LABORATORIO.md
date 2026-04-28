# Laboratorio de Pruebas — JWT-APP02
## Postman + Newman · Automatización de Pruebas de Seguridad JWT

---

## Objetivo

Diseñar y ejecutar un conjunto de pruebas automatizadas sobre una API REST con autenticación JWT, cubriendo:

- Autenticación y generación de tokens
- Acceso a rutas protegidas
- Manejo de tokens inválidos, ausentes o malformados
- Análisis de la estructura del JWT
- Documentación de vulnerabilidades con fines educativos

---

## Pre-requisitos

### Software requerido

| Herramienta | Versión mínima | Instalación |
|------------|---------------|-------------|
| Node.js    | 18+           | [nodejs.org](https://nodejs.org) |
| Newman     | 6+            | `npm install -g newman` |
| newman-reporter-htmlextra | última | `npm install -g newman-reporter-htmlextra` |
| Postman    | 10+ (opcional)| [postman.com](https://postman.com) |

### Instalar dependencias de una vez

```bash
npm install -g newman newman-reporter-htmlextra
```

---

## Estructura del Laboratorio

```
tests/
├── postman/
│   ├── JWT-APP02.postman_collection.json   ← Colección de pruebas
│   └── JWT-APP02.postman_environment.json  ← Variables de entorno
├── reports/
│   ├── reporte.html                        ← Generado tras ejecutar
│   └── results.json                        ← Resultados en JSON
├── run-tests.bat                           ← Script Windows
└── LABORATORIO.md                          ← Este archivo
```

---

## Paso 1 — Iniciar el backend

Abrir una terminal en la carpeta `backend/` y ejecutar:

```bash
cd backend
node index.js
```

Verificar que responde:

```
Servidor corriendo en puerto 4000
```

> **Captura requerida:** Terminal con el servidor activo en puerto 4000.

---

## Paso 2 — Importar en Postman (para pruebas manuales)

1. Abrir **Postman**
2. Hacer clic en **Import**
3. Seleccionar ambos archivos:
   - `tests/postman/JWT-APP02.postman_collection.json`
   - `tests/postman/JWT-APP02.postman_environment.json`
4. Seleccionar el entorno **"JWT-APP02 - Local"** en el selector superior derecho

> **Captura requerida:** Postman con la colección y el entorno importados.

---

## Paso 3 — Explorar la colección

La colección está organizada en **6 carpetas**:

### Carpeta 1 — Health Check
| Request | Método | Endpoint | Qué valida |
|---------|--------|----------|-----------|
| Servidor en línea | GET | `/` | Status 200, mensaje del servidor, tiempo < 500ms |

### Carpeta 2 — Autenticación (Login)
| Request | Método | Endpoint | Qué valida |
|---------|--------|----------|-----------|
| Credenciales válidas | POST | `/login` | Status 200, token JWT en respuesta, formato de 3 segmentos, header HS256, payload con username |
| Password incorrecta | POST | `/login` | Status 401, sin token en respuesta |
| Usuario inexistente | POST | `/login` | Status 401, sin token |
| Body vacío | POST | `/login` | Status != 200, sin token |
| Sin campo password | POST | `/login` | Status != 200, sin token |

### Carpeta 3 — Dashboard (Ruta Protegida)
| Request | Método | Endpoint | Qué valida |
|---------|--------|----------|-----------|
| Con token válido | GET | `/dashboard` | Status 200, mensaje de bienvenida con username |
| Sin token | GET | `/dashboard` | Status 401, mensaje de error |
| Token inválido (firma mala) | GET | `/dashboard` | Status 403 |
| Token malformado | GET | `/dashboard` | Status 403 |
| Sin prefijo Bearer | GET | `/dashboard` | Status 401 o 403 |

### Carpeta 4 — Análisis de Seguridad JWT
| Request | Qué analiza |
|---------|------------|
| Estructura y Claims | Header, payload, ausencia de `exp`, presencia de `iat` |
| localStorage | Documenta vulnerabilidad de almacenamiento del token |

### Carpeta 5 — Vulnerabilidades (Demo Educativo)
| Request | Qué demuestra |
|---------|--------------|
| `/steal` con token | El endpoint acepta tokens sin autenticación |
| `/steal` sin parámetro | Falta de validación de entrada |
| Dashboard con token robado | El token robado otorga acceso completo |

### Carpeta 6 — Flujo E2E
| Request | Qué valida |
|---------|-----------|
| Login + Dashboard | Flujo completo Login → Dashboard en un solo test |

> **Captura requerida:** Vista de la colección expandida en Postman mostrando las 6 carpetas.

---

## Paso 4 — Ejecutar manualmente en Postman

### Ejecución carpeta por carpeta

1. Click derecho en una carpeta → **Run folder**
2. Dejar el orden por defecto
3. Hacer click en **Run JWT-APP02**

> **Captura requerida:** Resultados de cada carpeta con tests en verde/rojo.

### Orden importante

Ejecutar **siempre en este orden** porque las carpetas posteriores dependen del token obtenido en la Carpeta 2:

```
1. Health Check
2. Autenticación (Login)   ← Genera y guarda el jwt_token
3. Dashboard               ← Usa jwt_token
4. Análisis de Seguridad   ← Usa jwt_token
5. Vulnerabilidades        ← Usa jwt_token y genera stolen_token
6. E2E                     ← Autosuficiente
```

---

## Paso 5 — Ejecutar con Newman (automatizado)

### Desde la raíz del proyecto

```bash
# Opción A: Script Windows (doble clic o desde cmd)
tests\run-tests.bat

# Opción B: npm script
npm run test:api

# Opción C: Newman directo
newman run tests/postman/JWT-APP02.postman_collection.json \
  -e tests/postman/JWT-APP02.postman_environment.json \
  --reporters cli,htmlextra \
  --reporter-htmlextra-export tests/reports/reporte.html
```

> **Captura requerida:** Salida de Newman en la terminal mostrando el resumen de tests.

---

## Paso 6 — Ver el reporte HTML

Después de ejecutar Newman, abrir:

```
tests/reports/reporte.html
```

El reporte incluye:
- Resumen general (passed / failed / skipped)
- Detalle de cada request y sus assertions
- Tiempos de respuesta
- Body de respuestas

> **Captura requerida:** Reporte HTML abierto en el navegador con el resumen visible.

---

## Casos de prueba — Resumen completo

| # | Carpeta | Request | Resultado esperado |
|---|---------|---------|-------------------|
| 1 | Health | GET / | 200, mensaje con puerto 4000 |
| 2 | Login | POST credenciales válidas | 200, token JWT HS256 |
| 3 | Login | POST password incorrecta | 401, sin token |
| 4 | Login | POST usuario inexistente | 401, sin token |
| 5 | Login | POST body vacío | 4xx, sin token |
| 6 | Login | POST sin campo password | 4xx, sin token |
| 7 | Dashboard | GET con token válido | 200, "Bienvenido admin" |
| 8 | Dashboard | GET sin token | 401 |
| 9 | Dashboard | GET token inválido | 403 |
| 10 | Dashboard | GET token malformado | 403 |
| 11 | Dashboard | GET sin prefijo Bearer | 401/403 |
| 12 | Seguridad | Análisis JWT | alg=HS256, sin exp, con iat |
| 13 | Seguridad | localStorage | Vulnerabilidad documentada |
| 14 | Vulnerab. | /steal con token | 200, token recibido |
| 15 | Vulnerab. | /steal sin parámetro | Observar comportamiento |
| 16 | Vulnerab. | Dashboard con token robado | 200 (impacto XSS) |
| 17 | E2E | Login + Dashboard | 200, flujo completo |

**Total: 17 casos de prueba · ~28 assertions**

---

## Variables de entorno

| Variable | Descripción | Se genera en |
|----------|------------|-------------|
| `base_url` | URL base del backend | Configuración inicial |
| `jwt_token` | Token JWT válido | POST /login exitoso |
| `stolen_token` | Token obtenido via /steal | GET /steal |
| `token_payload` | Payload decodificado | Análisis JWT |

---

## Vulnerabilidades documentadas (fines educativos)

| # | Vulnerabilidad | Severidad | Test que la detecta |
|---|---------------|-----------|-------------------|
| V1 | Secret key hardcodeada como `"1234"` | CRÍTICA | Carpeta 4 |
| V2 | Token sin fecha de expiración (`exp`) | ALTA | Carpeta 4 |
| V3 | Token en `localStorage` (XSS) | ALTA | Carpeta 4 + 5 |
| V4 | Endpoint `/steal` sin autenticación | ALTA | Carpeta 5 |
| V5 | Sin validación de entrada en `/steal` | MEDIA | Carpeta 5 |
| V6 | CORS permisivo (sin restricción de origen) | MEDIA | Observación |

---

## Capturas de pantalla requeridas (checklist)

- [ ] Terminal con backend activo en puerto 4000
- [ ] Importación de colección y entorno en Postman
- [ ] Vista de la colección expandida (6 carpetas)
- [ ] Ejecución de Carpeta 2 (Login) — todos los tests en verde
- [ ] Ejecución de Carpeta 3 (Dashboard) — tests de auth y rechazo
- [ ] Ejecución de Carpeta 4 (Análisis JWT) — warnings de vulnerabilidades en consola
- [ ] Ejecución de Carpeta 5 (Vulnerabilidades) — demo de robo de token
- [ ] Salida de Newman en terminal (resumen final)
- [ ] Reporte HTML abierto en navegador

---

## Notas finales

Este laboratorio es exclusivamente **educativo**. Las vulnerabilidades documentadas están presentes de forma **intencional** en el proyecto para demostrar vectores de ataque comunes en aplicaciones JWT. No aplicar estas técnicas en sistemas sin autorización expresa.
