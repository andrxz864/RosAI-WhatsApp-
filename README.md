# RosAI WhatsApp

Base técnica para el asistente de IA de RosAI en WhatsApp.

## Estructura actual

- `worker/index.js`: Cloudflare Worker y rutas de estado/webhook.
- `worker/ai.js`: cliente compatible con APIs de chat estilo OpenAI y personalidad inicial de RosAI.
- `wrangler.toml`: configuración de despliegue con Wrangler.

## Estado real

Esta es una base inicial, todavía no es un bot conectado ni responde mensajes de WhatsApp.

- `GET /health`: comprueba que el Worker está activo.
- `GET /webhook`: valida el desafío de verificación de Meta usando `WHATSAPP_VERIFY_TOKEN`.
- `POST /webhook`: acepta y confirma eventos JSON; el procesamiento de mensajes está pendiente.
- `worker/ai.js`: puede generar respuestas cuando se configuren las variables secretas del proveedor de IA.

## Variables y secretos

Configurar en Cloudflare Worker:

- `WHATSAPP_VERIFY_TOKEN` — secreto aleatorio que también se introduce en la configuración del webhook de Meta.
- `AI_API_KEY` — clave privada del proveedor de IA.
- `AI_MODEL` — identificador exacto del modelo elegido.
- `AI_BASE_URL` — opcional; por defecto usa `https://openrouter.ai/api/v1`.

Nunca guardar claves, tokens, números privados ni contraseñas en GitHub.

## Próximas etapas

1. Elegir y probar un proveedor/modelo gratuito con límites conocidos.
2. Desplegar el Worker y comprobar `/health`.
3. Implementar recepción de mensajes y respuestas salientes de WhatsApp.
4. Verificar firmas de webhooks de Meta y añadir protección contra abuso.
5. Añadir memoria separada por usuario y herramientas para documentos.

El plan gratuito de cada proveedor puede cambiar y no garantiza uso ilimitado. Revisar límites y condiciones antes de publicar el bot.
