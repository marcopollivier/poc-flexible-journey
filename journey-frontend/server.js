const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const BFF_URL = process.env.BFF_URL || "http://localhost:8080";

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Rota para servir o HTML principal
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Proxy para a API do BFF (evitar CORS issues)
app.use("/api", async (req, res) => {
  console.log(`🔄 Proxy request: ${req.method} ${req.originalUrl}`);
  console.log("📦 Request body:", req.body);
  console.log("📋 Request headers:", req.headers);

  try {
    const fetch = await import("node-fetch").then((module) => module.default);
    const bffUrl = `${BFF_URL}${req.originalUrl}`;

    console.log(`🎯 Fazendo request para: ${bffUrl}`);

    const response = await fetch(bffUrl, {
      method: req.method,
      headers: {
        "Content-Type": "application/json",
        ...req.headers,
      },
      body: req.method !== "GET" ? JSON.stringify(req.body) : undefined,
    });

    console.log(`📥 BFF response status: ${response.status}`);

    const data = await response.text();
    console.log(`📄 BFF response data:`, data);

    res.status(response.status).send(data);
  } catch (error) {
    console.error("💥 Proxy error:", error);
    res.status(500).json({ error: "Proxy error", message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Journey Frontend running on http://localhost:${PORT}`);
  console.log(`📡 Proxying API calls to ${BFF_URL}`);
});
