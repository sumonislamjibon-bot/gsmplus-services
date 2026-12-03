
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json"
        }
      });

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    try {
      if (url.pathname === "/api/health") {
        return json({
          success: true,
          message: "GSMPLUS Services API is running",
          status: "online"
        });
      }

      if (url.pathname === "/api/services" && request.method === "GET") {
        const result = await env.db.prepare(
          `SELECT id, name, category, description, price,
                  reseller_price, vip_price, distributor_price,
                  service_type, status, created_at
           FROM services
           WHERE status = 'active'
           ORDER BY id DESC`
        ).all();

        return json({
          success: true,
          total: result.results.length,
          services: result.results
        });
      }

      return json({
        success: false,
        message: "API endpoint not found"
      }, 404);

    } catch (error) {
      return json({
        success: false,
        message: "Database or server error",
        error: error.message
      }, 500);
    }
  }
};
