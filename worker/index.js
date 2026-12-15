export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/health" && request.method === "GET") {
      return Response.json({
        ok: true,
        service: "RosAI WhatsApp",
        stage: "webhook-foundation"
      });
    }

    // Meta webhook verification challenge.
    if (url.pathname === "/webhook" && request.method === "GET") {
      const mode = url.searchParams.get("hub.mode");
      const token = url.searchParams.get("hub.verify_token");
      const challenge = url.searchParams.get("hub.challenge");

      if (
        mode === "subscribe" &&
        token &&
        token === env.WHATSAPP_VERIFY_TOKEN &&
        challenge
      ) {
        return new Response(challenge, { status: 200 });
      }

      return new Response("Forbidden", { status: 403 });
    }

    // Accept incoming webhook events. Message handling is added in the next stage.
    if (url.pathname === "/webhook" && request.method === "POST") {
      const payload = await request.json().catch(() => null);
      if (!payload) {
        return new Response("Invalid JSON", { status: 400 });
      }

      // Avoid logging message bodies or personal data.
      return Response.json({ received: true });
    }

    return new Response("Not Found", { status: 404 });
  }
};
