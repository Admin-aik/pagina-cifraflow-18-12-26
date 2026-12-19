// cloudflare/worker.js
var worker_default = {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === "www.cifraflow.com" || url.hostname === "www.cifraflow.dev") {
      url.hostname = url.hostname.replace("www.", "");
      return Response.redirect(url.toString(), 301);
    }
    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }
    if (url.pathname === "/api/beta-tester" && request.method === "POST") {
      try {
        const data = await request.json();
        const clientIp = request.headers.get("cf-connecting-ip") || "";
        const userAgent = request.headers.get("user-agent") || "";
        if (!data.firstName || !data.lastName || !data.email || !data.phone) {
          return new Response(
            JSON.stringify({ success: false, error: "Faltan campos obligatorios" }),
            { status: 400, headers }
          );
        }
        const ticketId = data.id || `CF-BETA-${Math.floor(1e3 + Math.random() * 9e3)}`;
        await env.DB.prepare(`
          INSERT INTO beta_testers (id, first_name, last_name, user_type, phone, email, referral_source, comments, ip_address, user_agent)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          ticketId,
          data.firstName.trim(),
          data.lastName.trim(),
          data.userType || "Padre",
          data.phone.trim(),
          data.email.trim().toLowerCase(),
          data.referralSource || "Evento de Banco Plaza",
          data.comments ? data.comments.trim() : null,
          clientIp,
          userAgent
        ).run();
        return new Response(
          JSON.stringify({ success: true, ticketId }),
          { status: 201, headers }
        );
      } catch (err) {
        return new Response(
          JSON.stringify({ success: false, error: "Error al registrar en D1", details: err.message }),
          { status: 500, headers }
        );
      }
    }
    if (url.pathname === "/api/contact" && request.method === "POST") {
      try {
        const data = await request.json();
        const clientIp = request.headers.get("cf-connecting-ip") || "";
        const userAgent = request.headers.get("user-agent") || "";
        if (!data.fullName || !data.email) {
          return new Response(
            JSON.stringify({ success: false, error: "Faltan campos obligatorios" }),
            { status: 400, headers }
          );
        }
        await env.DB.prepare(`
          INSERT INTO contact_submissions (full_name, role, institution, email, phone, plan_name, message, ip_address, user_agent)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          data.fullName.trim(),
          data.role || "Director / Docente de Colegio",
          data.institution ? data.institution.trim() : "No especificado",
          data.email.trim().toLowerCase(),
          data.phone ? data.phone.trim() : null,
          data.planName || null,
          data.message ? data.message.trim() : null,
          clientIp,
          userAgent
        ).run();
        return new Response(
          JSON.stringify({ success: true }),
          { status: 201, headers }
        );
      } catch (err) {
        return new Response(
          JSON.stringify({ success: false, error: "Error al guardar contacto en D1", details: err.message }),
          { status: 500, headers }
        );
      }
    }
    return env.ASSETS.fetch(request);
  }
};
export {
  worker_default as default
};
//# sourceMappingURL=worker.js.map
