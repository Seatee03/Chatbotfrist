/**
 * Cloudflare Worker Proxy for Organization IT Support Chatbot
 * เก็บ GEMINI_API_KEY ไว้เป็นความลับบน Cloudflare (ไม่ต้องแจก Key ให้ผู้ใช้)
 *
 * วิธีติดตั้งบน Cloudflare (ฟรี):
 * 1. สมัคร/เข้าสู่ระบบ https://dash.cloudflare.com -> Workers & Pages -> Create -> Create Worker
 * 2. กด Deploy แล้วกด Edit code -> วางโค้ดไฟล์นี้ทั้งหมดแทนที่ของเดิม -> กด Deploy
 * 3. ไปที่ Settings -> Variables and Secrets -> Add:
 *    - Type: Secret
 *    - Variable name: GEMINI_API_KEY
 *    - Value: ใส่ Gemini API Key (AIza...) แล้วกด Save
 * 4. นำ URL ของ Worker (เช่น https://xxx.workers.dev) ไปใส่ใน proxyUrl ของ js/chat.js
 */

export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: { message: "Method not allowed" } }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!env.GEMINI_API_KEY) {
      return new Response(
        JSON.stringify({ error: { message: "Server missing GEMINI_API_KEY secret" } }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    try {
      const body = await request.json();
      const model = body.model || "gemini-3.5-flash-lite";
      const payload = body.payload;

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(env.GEMINI_API_KEY)}`;

      const upstream = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await upstream.text();
      return new Response(text, {
        status: upstream.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: { message: err.message } }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  },
};
