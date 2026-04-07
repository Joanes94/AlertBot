# AlertBot — Système de signalement connecté à Telegram

Application web moderne permettant de soumettre un signalement d’incident en temps réel. Chaque soumission déclenche l’envoi automatique d’un message formaté dans un groupe/canal Telegram via l’API Bot.

## ✨ Fonctionnalités

- Formulaire de signalement (Nom, Type, Description, Priorité)
- Priorité avec code couleur visuel
- Prévisualisation live du message Telegram
- Envoi en temps réel vers un groupe/canal Telegram
- UI moderne en dark mode (Vue 3 + TailwindCSS)

## 🧱 Stack

- **Frontend** : Vue 3, Vite, TailwindCSS
- **Backend** : Node.js, Express, API Telegram

## 📁 Structure du projet

```
AlertBot/
├─ Backend/
│  ├─ server.js
│  ├─ package.json
│  └─ .env
├─ frontend/
│  ├─ src/
│  ├─ package.json
│  ├─ tailwind.config.js
│  ├─ postcss.config.js
│  └─ .env
└─ README.md
```

## ⚙️ Pré-requis

- Node.js ≥ 20
- Un bot Telegram (créé via @BotFather)
- Un groupe/canal Telegram avec le bot ajouté

## 🔐 Variables d’environnement

### Backend — `Backend/.env`

```
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_CHAT_ID=your_chat_id_here
PORT=3001
```

### Frontend — `frontend/.env`

```
VITE_API_BASE_URL=http://localhost:3001
```

> ⚠️ Ne commitez jamais vos tokens dans GitHub. Le `.gitignore` les exclut.

## 🚀 Installation & Lancement

### Backend

```
cd Backend
npm install
npm run dev
```

Le serveur démarre sur `http://localhost:3001`.

### Frontend

```
cd frontend
npm install
npm run dev
```

Le site démarre sur `http://localhost:5173`.

## ✅ Test API (Postman)

- **POST** `http://localhost:3001/api/alerts`
- **Headers** : `Content-Type: application/json`
- **Body** :

```json
{
  "name": "Jean Dupont",
  "incidentType": "Urgence",
  "priority": "Critique",
  "description": "Développement backend indisponible depuis 10 min."
}
```

## 🛰️ Format du message Telegram

```
🚨 NOUVELLE ALERTE
────────────────
👤 Jean Dupont
📌 Type : Urgence
⚡ Priorité : 🔴 CRITIQUE
📝 Développement backend indisponible depuis 10 min.
────────────────
📅 Reçu le : 07/04/2026 à 14h32
```

## ✅ Déploiement

- Frontend : Vercel / Netlify / Render
- Backend : Render / Railway / Fly.io

## 👨‍💻 Auteur

Projet réalisé par **AlertBot**.

---

Besoin d’aide pour la mise en ligne ou la version production ? Ouvre une issue ou demande-moi directement.
