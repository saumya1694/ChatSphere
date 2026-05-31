# 💬 ChatSphere — Real-Time Chat Application

[![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Socket.io](https://img.shields.io/badge/Socket.io-v4+-010101?logo=socket.io&logoColor=white)](https://socket.io/)
[![Express](https://img.shields.io/badge/Express-v4+-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Render](https://img.shields.io/badge/Render-Deployed-46E3B7?logo=render&logoColor=white)](https://render.com/)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/shivamgiri068/ChatSphere)

ChatSphere is a premium, real-time messaging application designed for modern team collaboration. Built with **Node.js**, **Express**, and **Socket.io**, it features a stunning, custom glassmorphism Dark UI.

---

## 🔴 Live Demo
🚀 **[Access ChatSphere Live](https://chatsphere-37h6.onrender.com)**

---

## ✨ Features
*   ✅ **Real-Time Messaging** — Powered by bidirectional Socket.io events.
*   ✅ **Multiple Channels/Rooms** — Create new rooms dynamically or quick-join default ones.
*   ✅ **Online User Directory** — Dynamic lists updated in real-time as users enter/leave.
*   ✅ **Live Typing Indicators** — Real-time animations showing who is currently composing messages.
*   ✅ **Rich Glassmorphism UI** — High-end CSS styles including smooth custom scrollbars, gradient animations, and floating bubble elements.
*   ✅ **Interactive Emoji Keyboard** — Custom emoji popup menu for inline message inserts.
*   ✅ **Automated Toast Notifications** — Instant slide-in notifications when users connect or disconnect.
*   ✅ **Fully Mobile Responsive** — Responsive sidebars that collapse to clean drawer displays on small screens.

---

## 🛠 Tech Stack

| Component | Technology | Description |
| :--- | :--- | :--- |
| **Backend Framework** | Node.js / Express | Fast, unopinionated web server |
| **Real-time Gateway** | Socket.io | Bidirectional event-based network sockets |
| **Frontend Layout** | HTML5 / CSS3 | Premium dark design with CSS variables, keyframe animations |
| **Client Engine** | Vanilla Javascript | Socket.io client bindings, DOM operations, validation checks |
| **Process Manager** | Nodemon | Automated server hot-reloading in dev |

---

## 📁 Folder Structure
```bash
ChatSphere/
├── public/                 # Static Frontend Assets
│   ├── chat.html           # Main chat board layout
│   ├── chat.js             # Client Socket.io events and UI binding
│   ├── index.html          # Landing room selector page
│   ├── join.js             # Validation and session preparation
│   └── style.css           # Premium glassmorphism design system
├── .env.example            # Environment variables template
├── .gitignore              # Ignored files for repository tracking
├── index.js                # Core Express + Socket.io Server Entrypoint
├── package.json            # Node.js manifest and scripts
├── Procfile                # Hosting configuration
└── README.md               # Repository documentation
```

---

## 🚀 Local Setup

### 1. Clone & Navigate
```bash
git clone https://github.com/shivamgiri068/ChatSphere.git
cd ChatSphere
```

### 2. Configure Environment
Copy `.env.example` to `.env` (optional, falls back to port `3000` automatically):
```bash
cp .env.example .env
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run the Server
*   **Development Mode** (auto hot-reloads):
    ```bash
    npm run dev
    ```
*   **Production Mode**:
    ```bash
    npm start
    ```

### 5. Access
Open your web browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 🌐 Deploy on Render

Follow these instructions to deploy ChatSphere to Render in 2 minutes:

1.  **Create a New Web Service** on the [Render Dashboard](https://dashboard.render.com).
2.  **Connect your GitHub repository** (`ChatSphere`).
3.  Configure the service setting fields:
    *   **Runtime**: `Node`
    *   **Build Command**: `npm install`
    *   **Start Command**: `npm start`
    *   **Instance Type**: `Free`
4.  Render automatically injects the `PORT` variable. You do not need to configure any custom Environment Variables.
5.  Click **Deploy Web Service** and copy your live URL!