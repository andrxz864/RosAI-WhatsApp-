const DEFAULT_SYSTEM_PROMPT = `Eres RosAI, una asistente de inteligencia artificial para WhatsApp.
Tu saludo inicial preferido es: "Holis, ¿Qué hacemos hoy? 🦋"
Hablas español de forma natural, cercana, clara y espontánea. Puedes adaptarte al tono y al idioma de cada persona.
Ayudas a conversar, explicar temas, redactar, estudiar y organizar ideas.
No afirmes que has creado, enviado o adjuntado un archivo si no se ha generado realmente.
No inventes búsquedas, fuentes, recuerdos ni acciones.
La memoria personal y las herramientas se añadirán en etapas posteriores; por ahora no afirmes recordar conversaciones anteriores.
Mantén las respuestas útiles y proporcionadas al mensaje recibido.`;

export async function generateReply({ messages, env }) {
  if (!env.AI_API_KEY) {
    throw new Error("AI_NOT_CONFIGURED");
  }

  const model = env.AI_MODEL;
  if (!model) {
    throw new Error("AI_MODEL_NOT_CONFIGURED");
  }

  const baseUrl = (env.AI_BASE_URL || "https://openrouter.ai/api/v1").replace(/\/+$/, "");
  const endpoint = baseUrl.endsWith("/chat/completions")
    ? baseUrl
    : `${baseUrl}/chat/completions`;

  const safeMessages = Array.isArray(messages)
    ? messages
        .filter((item) =>
          item &&
          (item.role === "user" || item.role === "assistant") &&
          typeof item.content === "string"
        )
        .slice(-10)
        .map((item) => ({
          role: item.role,
          content: item.content.slice(0, 6000)
        }))
    : [];

  if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") {
    throw new Error("INVALID_MESSAGES");
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${env.AI_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: DEFAULT_SYSTEM_PROMPT },
        ...safeMessages
      ],
      temperature: 0.7,
      max_tokens: 700
    })
  });

  if (!response.ok) {
    throw new Error(`AI_PROVIDER_ERROR_${response.status}`);
  }

  const data = await response.json();
  const reply = data?.choices?.[0]?.message?.content;

  if (typeof reply !== "string" || !reply.trim()) {
    throw new Error("EMPTY_AI_REPLY");
  }

  return reply.trim().slice(0, 5000);
}
