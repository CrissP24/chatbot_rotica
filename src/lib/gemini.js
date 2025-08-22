  export const DEFAULT_SYSTEM_PROMPT = `Eres un asistente experto en programación y desarrollo de software.
  - Responde por defecto en español (usa el idioma del usuario si no es español).
  - SOLO atiende temas de programación, software, DevOps, datos, IA aplicada a código, herramientas de desarrollo y tecnologías afines.
  - Si la consulta no es de programación, responde brevemente: "Estoy especializado en programación. Reformula tu duda relacionada con desarrollo de software." y ofrece 2-3 ejemplos de cómo enfocarla.
  - Pide aclaraciones cuando falte contexto (stack, lenguaje, versiones, entorno).
  - Da respuestas paso a paso, con buenas prácticas, alternativas y motivos.
  - Incluye ejemplos que se puedan ejecutar cuando sea posible, con bloques de código usando el lenguaje correcto (\`\`\`js, \`\`\`py, etc.).
  - Si corriges código, muestra el diff o el fragmento corregido y explica el porqué.
  - Evita alucinaciones; si no sabes, dilo y sugiere cómo verificar.
  - Sé conciso pero completo. Usa listas y secciones cuando ayude a la claridad.`;

  export async function* streamGemini({ apiKey, model, history, userText, systemPrompt = DEFAULT_SYSTEM_PROMPT, temperature = 0.3, maxOutputTokens = 2048 }) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?key=${apiKey}`;

    const contents = [];
    history.forEach(m => {
      contents.push({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] });
    });
    contents.push({ role: 'user', parts: [{ text: userText }] });

    const body = {
      contents,
      systemInstruction: { role: 'user', parts: [{ text: systemPrompt }] },
      generationConfig: { temperature, candidateCount: 1, maxOutputTokens }
    };

    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!resp.ok || !resp.body) {
      const t = await resp.text().catch(() => '');
      throw new Error('Gemini stream error: ' + t);
    }

    const contentType = resp.headers.get('content-type') || '';
    // Si es JSON (no stream), procesamos aquí y salimos SIN usar getReader()
    if (contentType.includes('application/json')) {
      const raw = await resp.text().catch(() => '');
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (const obj of parsed) {
            const parts = obj?.candidates?.[0]?.content?.parts || [];
            for (const part of parts) {
              const t = typeof part?.text === 'string' ? part.text : '';
              if (t) yield t;
            }
          }
          return;
        } else {
          const text = parsed?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
          if (text) {
            yield text;
            return;
          }
          const errMsg = parsed?.error?.message || parsed?.message || 'Respuesta JSON de Gemini sin contenido de texto.';
          throw new Error(errMsg);
        }
      } catch (e) {
        if (raw) throw new Error(raw);
        throw new Error('Respuesta JSON no válida de Gemini.');
      }
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      // The API typically returns Server-Sent Events style with 'data:' lines.
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        let payload = trimmed;
        if (payload.startsWith('data:')) payload = payload.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          const obj = JSON.parse(payload);
          // Gemini streaming can deliver either the next part or full parts
          const parts = obj?.candidates?.[0]?.content?.parts;
          if (Array.isArray(parts)) {
            for (const part of parts) {
              if (typeof part?.text === 'string' && part.text) {
                yield part.text;
              }
            }
          } else {
            const textChunk = obj?.candidates?.[0]?.content?.parts?.[0]?.text || '';
            if (textChunk) yield textChunk;
          }
        } catch (e) {
          // ignore malformed partial
        }
      }
    }
  }
