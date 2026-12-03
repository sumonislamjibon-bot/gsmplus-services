
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    const json = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: {
          ...headers,
          "Content-Type": "application/json; charset=UTF-8"
        }
      });

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    try {
      if (url.pathname === "/api/health") {
        return json({
          success: true,
          message: "GSMPLUS Services API is running",
          status: "online"
        });
      }

      if (
        url.pathname === "/api/services" &&
        request.method === "GET"
      ) {
        const result = await env.db.prepare(`
          SELECT
            id,
            name,
            category,
            description,
            price,
            reseller_price,
            vip_price,
            distributor_price,
            service_type,
            status,
            created_at
          FROM services
          WHERE status = 'active'
          ORDER BY id DESC
        `).all();

        return json({
          success: true,
          total: result.results.length,
          services: result.results
        });
      }

      if (
        url.pathname === "/" ||
        url.pathname === "/index.html"
      ) {
        return new Response(homePage, {
          headers: {
            ...headers,
            "Content-Type": "text/html; charset=UTF-8"
          }
        });
      }

      return json({
        success: false,
        message: "API endpoint not found"
      }, 404);

    } catch (error) {
      return json({
        success: false,
        message: "Server error",
        error: error.message
      }, 500);
    }
  }
};

const homePage = `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#101827">
<title>GSMPLUS Services</title>

<style>
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: Arial, sans-serif;
  background: #f3f6fb;
  color: #172033;
}

header {
  background: #101827;
  color: white;
  padding: 17px 5%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.logo {
  font-size: 23px;
  font-weight: bold;
  color: #38d9a9;
}

nav a {
  color: white;
  text-decoration: none;
  margin-left: 15px;
  font-size: 14px;
}

.lang {
  border: 0;
  background: #38d9a9;
  padding: 9px 13px;
  border-radius: 7px;
  font-weight: bold;
  cursor: pointer;
}

.hero {
  background: linear-gradient(135deg, #101827, #164e63);
  color: white;
  text-align: center;
  padding: 65px 18px;
}

.hero h1 {
  font-size: 32px;
  margin-bottom: 15px;
}

.hero p {
  color: #d8e7ef;
  line-height: 1.7;
}

.hero button {
  margin-top: 23px;
  padding: 13px 24px;
  background: #38d9a9;
  border: none;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
}

.container {
  max-width: 1100px;
  margin: auto;
  padding: 35px 16px;
}

.section-title {
  text-align: center;
  margin-bottom: 22px;
}

.search {
  width: 100%;
  padding: 13px;
  border: 1px solid #ccd5e0;
  border-radius: 8px;
  margin-bottom: 20px;
  font-size: 16px;
}

.services {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.service-card {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 3px 12px #0000000d;
}

.service-card h3 {
  margin-bottom: 10px;
  color: #123b55;
}

.service-card p {
  color: #667085;
  line-height: 1.6;
  margin-bottom: 10px;
}

.price {
  color: #087f5b;
  font-weight: bold;
  font-size: 18px;
}

.status {
  margin-top: 10px;
  color: #087f5b;
  font-size: 13px;
}

footer {
  background: #101827;
  color: #cbd5e1;
  text-align: center;
  padding: 25px 12px;
  line-height: 1.8;
}

.empty {
  text-align: center;
  color: #667085;
  padding: 25px;
  grid-column: 1 / -1;
}

@media (max-width: 600px) {
  header {
    justify-content: center;
  }

  nav {
    width: 100%;
    text-align: center;
  }

  nav a {
    margin: 0 7px;
  }

  .hero h1 {
    font-size: 26px;
  }
}
</style>
</head>

<body>

<header>
  <div class="logo">GSMPLUS Services</div>

  <nav>
    <a href="#home" data-bn="হোম" data-en="Home">হোম</a>
    <a href="#services" data-bn="সার্ভিস" data-en="Services">সার্ভিস</a>
    <a href="#contact" data-bn="যোগাযোগ" data-en="Contact">যোগাযোগ</a>
  </nav>

  <button class="lang" onclick="toggleLanguage()">
    English
  </button>
</header>

<section class="hero" id="home">
  <h1 data-bn="GSMPLUS Services-এ স্বাগতম"
      data-en="Welcome to GSMPLUS Services">
    GSMPLUS Services-এ স্বাগতম
  </h1>

  <p
    data-bn="আপনার প্রয়োজনীয় মোবাইল সার্ভিস ও ডিজিটাল সেবা এক জায়গায়।"
    data-en="Your mobile services and digital solutions in one place.">
    আপনার প্রয়োজনীয় মোবাইল সার্ভিস ও ডিজিটাল সেবা এক জায়গায়।
  </p>

  <button
    onclick="document.getElementById('services').scrollIntoView({behavior:'smooth'})"
    data-bn="সার্ভিস দেখুন"
    data-en="Explore Services">
    সার্ভিস দেখুন
  </button>
</section>

<main class="container" id="services">
  <div class="section-title">
    <h2 data-bn="আমাদের সার্ভিস"
        data-en="Our Services">
      আমাদের সার্ভিস
    </h2>
    <p data-bn="আপনার পছন্দের সার্ভিস খুঁজুন"
       data-en="Find the service you need">
      আপনার পছন্দের সার্ভিস খুঁজুন
    </p>
  </div>

  <input
    class="search"
    id="search"
    type="search"
    placeholder="সার্ভিস খুঁজুন..."
    oninput="filterServices()">

  <div class="services" id="serviceList">
    <div class="empty">সার্ভিস লোড হচ্ছে...</div>
  </div>
</main>

<footer id="contact">
  <h3>GSMPLUS Services</h3>
  <p data-bn="আপনার বিশ্বস্ত ডিজিটাল সার্ভিস প্ল্যাটফর্ম"
     data-en="Your trusted digital service platform">
    আপনার বিশ্বস্ত ডিজিটাল সার্ভিস প্ল্যাটফর্ম
  </p>
  <p>© 2026 GSMPLUS Services</p>
</footer>

<script>
let currentLanguage = "bn";
let allServices = [];

function toggleLanguage() {
  currentLanguage = currentLanguage === "bn" ? "en" : "bn";

  document.querySelectorAll("[data-bn]").forEach(element => {
    element.textContent =
      element.getAttribute("data-" + currentLanguage);
  });

  document.querySelector(".lang").textContent =
    currentLanguage === "bn" ? "English" : "বাংলা";

  document.getElementById("search").placeholder =
    currentLanguage === "bn"
      ? "সার্ভিস খুঁজুন..."
      : "Search services...";

  renderServices(allServices);
}

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function renderServices(services) {
  const list = document.getElementById("serviceList");

  if (!services.length) {
    list.innerHTML =
      '<div class="empty">কোনো সার্ভিস পাওয়া যায়নি।</div>';
    return;
  }

  list.innerHTML = services.map(service => `
    <div class="service-card">
      <h3>${safe(service.name)}</h3>
      <p>${safe(service.category || "")}</p>
      <p>${safe(service.description || "")}</p>
      <div class="price">
        ৳ ${safe(service.price)}
      </div>
      <div class="status">
        ${currentLanguage === "bn" ? "সক্রিয়" : "Active"}
      </div>
    </div>
  `).join("");
}

function filterServices() {
  const term = document.getElementById("search")
    .value.toLowerCase();

  const filtered = allServices.filter(service =>
    String(service.name || "").toLowerCase().includes(term) ||
    String(service.category || "").toLowerCase().includes(term) ||
    String(service.description || "").toLowerCase().includes(term)
  );

  renderServices(filtered);
}

async function loadServices() {
  const list = document.getElementById("serviceList");

  try {
    const response = await fetch("/api/services");
    const data = await response.json();

    if (!data.success) {
      throw new Error(data.message || "Service loading failed");
    }

    allServices = data.services || [];
    renderServices(allServices);

  } catch (error) {
    list.innerHTML = `
      <div class="empty">
        সার্ভিস লোড করা যায়নি। পরে আবার চেষ্টা করুন।
      </div>
    `;
  }
}

loadServices();
</script>

</body>
</html>`;
