# VoxDev Assistant (React + Vite)

Asistente virtual para **programación** con **voz** por defecto y **texto** opcional, usando **Gemini** con **streaming**, render de **Markdown con highlight**, robot animado, e **inactividad a 30s** que vuelve a la pantalla principal. Incluye integración **opcional** con **VS Code** vía WebSocket para enviar bloques de código detectados en las respuestas.

## Requisitos
- Node.js 18+
- Una API Key de Google AI Studio (Gemini)

## Instalación
```bash
npm install
npm run dev
```

Luego abre `http://localhost:5173`, entra a **⚙️ Ajustes** y pega tu **API Key** y el **modelo** (por defecto `gemini-1.5-flash`).

## Integración con VS Code (opcional)
En **⚙️ Ajustes**, coloca una URL de WebSocket (por ejemplo `ws://localhost:17890`). 
Cuando el asistente genere bloques de código en Markdown (```lang ... ```), los enviará como:
```json
{ "type": "codeBlocks", "blocks": [{ "lang": "js", "code": "// ..." }] }
```
para que un servidor/extension de VS Code lo reciba y aplique.

## Notas
- El reconocimiento de voz depende del navegador (Chrome recomendado).
- La API Key se guarda en `localStorage` del navegador.
- Si tu navegador no soporta Web Speech API, puedes usar el modo “Voz + Teclado”.
