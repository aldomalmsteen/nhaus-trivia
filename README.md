# 🏆 NHaus Trivia Quizz — Speed Dating de Talento

Aplicación web interactiva de trivia corporativa desarrollada para eventos de **INHAUS** y **Aumenta**.

## ✨ Características Principales

- **8 Empresas / 800 Preguntas:** Selección manual o mediante sorteo aleatorio tipo ruleta.
- **Modo Juego Interactivo:** Temporizador de 20s, 3 vidas, rachas con multiplicador (`x1.5`, `x2`), efectos de sonido, música de fondo y vibración háptica en móviles.
- **3 Comodines:** `50:50` (descarta 2 opciones), `+15 SEG` y `SALTAR` pregunta.
- **Sistema Anti-Trampas:** Penaliza con -5 segundos si el jugador cambia de pestaña o minimiza el navegador.
- **Ranking Global en Vivo (Supabase):** Tabla Top 10 con actualización automática cada 5 segundos y código QR en pantalla para acceso rápido desde celulares.
- **Panel de Administración (`/admin`):** Exportación del ranking completo a Excel (`.csv`) y reseteo de puntajes para el evento.

---

## 🚀 Desarrollo Local

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Copiar el archivo de variables de entorno y completar las credenciales de Supabase:
   ```bash
   cp .env.example .env.local
   ```
3. Iniciar servidor de desarrollo:
   ```bash
   npm run dev
   ```

---

## 🐳 Despliegue en VPS con Dokploy

Este repositorio ya incluye un `Dockerfile` multi-etapa (Node 22 + Nginx) y `nginx.conf` preconfigurados para **Dokploy**:

1. **Crear Aplicación en Dokploy:**
   - En tu panel de Dokploy, creá un servicio de tipo **Application**.
   - Conectá tu cuenta de GitHub y seleccioná el repositorio `aldomalmsteen/nhaus-trivia` (rama `main`).
   - En **Build Type**, elegí **Dockerfile** (`Dockerfile` en la raíz `/`).

2. **Configurar Variables de Entorno:**
   - En la pestaña **Environment** de tu aplicación en Dokploy, agregá:
     ```env
     VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
     VITE_SUPABASE_ANON_KEY=tu-anon-key-de-supabase
     ```
   - *(El contenedor soporta tanto variables de entorno en **Runtime** como **Build-time Arguments**, por lo que las tomará automáticamente al iniciar).*

3. **Configurar Dominio (Traefik / Dokploy):**
   - En la pestaña **Domains**, asigná tu dominio o subdominio y apuntá al **Container Port `80`** con HTTPS (Let's Encrypt) activado.

4. **Deploy:**
   - Hacé clic en **Deploy** y listo. Todas las rutas (`/`, `/categories`, `/game`, `/leaderboard`, `/admin`) funcionarán sin errores `404`.
