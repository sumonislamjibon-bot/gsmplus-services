
const homePage = String.raw`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GSMPLUS Services</title>
  <meta name="description" content="GSMPLUS Services - Mobile software and GSM solutions">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Arial, sans-serif;
      background: #f3f6fb;
      color: #172033;
    }
    header {
      background: #101d36;
      color: white;
      padding: 22px 16px;
      text-align: center;
    }
    header h1 { margin: 0; font-size: 27px; }
    header p { margin: 9px 0 0; color: #cbd5e1; }
    nav {
      background: #172b4d;
      padding: 12px;
      text-align: center;
    }
    nav a {
      color: white;
      text-decoration: none;
      margin: 0 12px;
      font-size: 14px;
    }
    .hero {
      padding: 45px 18px;
      text-align: center;
      background: linear-gradient(135deg, #173d75, #087eaa);
      color: white;
    }
    .hero h2 { font-size: 29px; margin: 0 0 12px; }
    .hero p { margin: 0; line-height: 1.6; }
    .container {
      max-width: 1050px;
      margin: auto;
      padding: 25px 16px;
    }
    .search {
      width: 100%;
      padding: 14px;
      border: 1px solid #ccd5e2;
      border-radius: 9px;
      font-size: 16px;
      margin-bottom: 20px;
    }
    .section-title { text-align: center; margin: 15px 0 22px; }
    .services {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }
    .service-card {
      background: white;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 3px 14px #14213d12;
    }
    .service-card h3 { margin-top: 0; color: #173d75; }
    .service-card p { color: #596579; line-height: 1.5; }
    .price { font-weight: bold; color: #087e62; }
    .status { color: #64748b; text-align: center; padding: 25px; }
    footer {
      margin-top: 35px;
      background: #101d36;
      color: #cbd5e1;
      text-align: center;
      padding: 22px;
      font-size: 13px;
    }
  </style>
</head>
<body>
  <header>
    <h1>GSMPLUS Services</h1>
    <p>Your Trusted GSM Service Platform</p>
  </header>

  <nav>
    <a href="/">Home</a>
    <a href="#services">Services</a>
    <a href="#contact">Contact</a>
  </nav>

  <section class="hero">
    <h2>Welcome to GSMPLUS</h2>
    <p>Mobile Software, IMEI and GSM Solutions</p>
  </section>

  <main class="container" id="services">
    <h2 class="section-title">Available Services</h2>
    <input
      class="search"
      id="search"
      type="search"
      placeholder="Search services..."
      aria-label="Search services"
    >
    <div id="serviceList" class="services">
      <p class="status">Loading services...</p>
    </div>
  </main>

  <footer id="contact">
    <p>GSMPLUS Services</p>
    <p>Professional GSM Solutions</p>
  </footer>

  <script>
    var allServices = [];

    function escapeHTML(value) {
      return String(value == null ? "" : value).replace(/[&<>"']/g, function(char) {
        return {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;"
        }[char];
      });
    }

    function renderServices(items) {
      var list = document.getElementById("serviceList");

      if (!items.length) {
        list.innerHTML = '<p class="status">No services available yet.</p>';
        return;
      }

      list.innerHTML = items.map(function(service) {
        var name = service.name || service.title || "GSM Service";
        var description = service.description || "Service details coming soon.";
        var price = service.price == null ? "" : service.price;

        return '<article class="service-card">' +
          '<h3>' + escapeHTML(name) + '</h3>' +
          '<p>' + escapeHTML(description) + '</p>' +
          (price !== "" ? '<p class="price">Price: ' + escapeHTML(price) + '</p>' : '') +
          '</article>';
      }).join("");
    }

    async function loadServices() {
      var list = document.getElementById("serviceList");

      try {
        var response = await fetch("/api/services");
        var data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Could not load services");
        }

        allServices = Array.isArray(data.services) ? data.services : [];
        renderServices(allServices);
      } catch (error) {
        list.innerHTML = '<p class="status">Services could not be loaded. Please try again later.</p>';
      }
    }

    document.getElementById("search").addEventListener("input", function(event) {
      var query = event.target.value.toLowerCase().trim();

      var filtered = allServices.filter(function(service) {
        var name = String(service.name || service.title || "").toLowerCase();
        var description = String(service.description || "").toLowerCase();
        return name.includes(query) || description.includes(query);
      });

      renderServices(filtered);
    });

    loadServices();
  </script>
</body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    function jsonResponse(data, status = 200) {
      return new Response(JSON.stringify(data), {
        status,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json; charset=utf-8"
        }
      });
    }

    try {
      if (request.method !== "GET") {
        return jsonResponse({
          success: false,
          message: "Method not allowed"
        }, 405);
      }

      if (url.pathname === "/api/health") {
        return jsonResponse({
          success: true,
          message: "GSMPLUS Services API is running",
          status: "online"
        });
      }

      if (url.pathname === "/api/services") {
        if (!env.db) {
          return jsonResponse({
            success: false,
            message: "Database binding is not configured"
          }, 500);
        }

        const result = await env.db
          .prepare("SELECT * FROM services")
          .all();

        const services = result.results || [];

        const activeServices = services.filter(function(service) {
          if (service.status == null) return true;
          return String(service.status).toLowerCase() === "active";
        });

        return jsonResponse({
          success: true,
          total: activeServices.length,
          services: activeServices
        });
      }

      if (url.pathname === "/" || url.pathname === "/index.html") {
        return new Response(homePage, {
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-cache"
          }
        });
      }

      return jsonResponse({
        success: false,
        message: "API endpoint not found"
      }, 404);

    } catch (error) {
      return jsonResponse({
        success: false,
        message: "Internal server error",
        error: error.message
      }, 500);
    }
  }
};
