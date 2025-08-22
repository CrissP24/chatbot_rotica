  const DEFAULT_OLLAMA_SYSTEM_PROMPT = `Eres un asistente experto en programación y desarrollo de software.
  - Responde por defecto en español (usa el idioma del usuario si no es español).
  - SOLO atiende temas de programación, software, DevOps, datos, IA aplicada a código, herramientas de desarrollo y tecnologías afines.
  - Si la consulta no es de programación, responde brevemente: "Estoy especializado en programación. Reformula tu duda relacionada con desarrollo de software." y ofrece 2-3 ejemplos de cómo enfocarla.
  - Pide aclaraciones cuando falte contexto (stack, lenguaje, versiones, entorno).
  - Da respuestas paso a paso, con buenas prácticas, alternativas y motivos.
  - Incluye ejemplos que se puedan ejecutar cuando sea posible, con bloques de código usando el lenguaje correcto (\`\`\`js, \`\`\`py, etc.).
  - Si corriges código, muestra el diff o el fragmento corregido y explica el porqué.
  - Evita alucinaciones; si no sabes, dilo y sugiere cómo verificar.
  - Sé conciso pero completo. Usa listas y secciones cuando ayude a la claridad.`;

  export async function* streamOllama({ baseUrl = 'http://localhost:11434', model = 'llama3.2', history, userText, systemPrompt = DEFAULT_OLLAMA_SYSTEM_PROMPT, temperature = 0.3 }) {
    const url = `${baseUrl.replace(/\/$/, '')}/api/chat`;

    const messages = [];
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
    history.forEach(m => {
      messages.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.text });
    });
    messages.push({ role: 'user', content: userText });

    const body = {
      model,
      stream: true,
      options: { temperature },
      messages
    };

    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    if (!resp.ok || !resp.body) {
      const t = await resp.text().catch(() => '');
      throw new Error('Ollama stream error: ' + t);
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const obj = JSON.parse(trimmed);
          if (obj?.message?.content) {
            yield obj.message.content;
          }
        } catch (e) {
          // ignore
        }
      }
    }
  }



