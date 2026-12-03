
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    const headers = {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    if (url.pathname === "/api/health") {
      return new Response(
        JSON.stringify({
          success: true,
          message: "GSMPLUS Services API is running",
          status: "online"
        }),
        { headers }
      );
    }

    return new Response(
      JSON.stringify({
        success: false,
        message: "GSMPLUS Services API",
        status: 404
      }),
      {
        status: 404,
        headers
      }
    );
  }
};
