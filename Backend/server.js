const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

const incidentTypeMap = {
  urgence: "Urgence",
  information: "Information",
  alerte: "Alerte",
  autre: "Autre",
};

const priorityMap = {
  faible: { label: "FAIBLE", emoji: "🟢" },
  moyen: { label: "MOYEN", emoji: "🟠" },
  critique: { label: "CRITIQUE", emoji: "🔴" },
};

const requiredEnv = ["TELEGRAM_BOT_TOKEN", "TELEGRAM_CHAT_ID"];

function normalizeKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function formatTimestamp(date = new Date()) {
  const datePart = date.toLocaleDateString("fr-FR");
  const timePart = date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  return `${datePart} à ${timePart}`;
}

function buildTelegramMessage({ name, incidentType, priorityKey, description }) {
  const priority = priorityMap[priorityKey];
  const lines = [
    "🚨 NOUVELLE ALERTE",
    "────────────────",
    `👤 ${name}`,
    `📌 Type : ${incidentType}`,
    `⚡ Priorité : ${priority.emoji} ${priority.label}`,
    `📝 ${description}`,
    "────────────────",
    `📅 Reçu le : ${formatTimestamp()}`,
  ];

  return lines.join("\n");
}

async function sendTelegramMessage(message) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
    }),
  });

  if (!response.ok) {
    const errorPayload = await response.text();
    throw new Error(`Erreur Telegram API: ${response.status} ${errorPayload}`);
  }

  return response.json();
}

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/alerts", async (req, res) => {
  const { name, incidentType, priority, description } = req.body || {};

  const missingEnv = requiredEnv.filter((key) => !process.env[key]);
  if (missingEnv.length) {
    return res.status(500).json({
      error: "Configuration manquante",
      missing: missingEnv,
    });
  }

  const normalizedTypeKey = normalizeKey(incidentType);
  const normalizedPriorityKey = normalizeKey(priority);

  const resolvedType = incidentTypeMap[normalizedTypeKey];
  const resolvedPriority = priorityMap[normalizedPriorityKey];

  if (!name || !resolvedType || !resolvedPriority || !description) {
    return res.status(400).json({
      error: "Champs invalides",
      details: {
        name: !!name,
        incidentType: !!resolvedType,
        priority: !!resolvedPriority,
        description: !!description,
      },
    });
  }

  try {
    const message = buildTelegramMessage({
      name: String(name).trim(),
      incidentType: resolvedType,
      priorityKey: normalizedPriorityKey,
      description: String(description).trim(),
    });

    await sendTelegramMessage(message);

    return res.json({
      status: "sent",
      messagePreview: message,
    });
  } catch (error) {
    return res.status(502).json({
      error: "Échec de l'envoi Telegram",
      details: error.message,
    });
  }
});

app.listen(port, () => {
  console.log(`AlertBot backend prêt sur http://localhost:${port}`);
});
