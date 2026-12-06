# StateSync Web — Websites That Resume Themselves

\<p align="center">   \<b>A Cross-Device Web Application for Seamless Working State Recovery\</b> \</p>

\<p align="center">   SpectoV Hackathon | Web Development Track \</p>

\<p align="center">
&#x20; \<b>Problem ID:\</b> 01SNH-WD-01
\</p>

---

## 📌 Project Overview

StateSync Web is a cross-device state recovery platform that enables users to resume their unfinished work from exactly where they left off.

Unlike traditional web applications that restore only saved data, StateSync Web reconstructs the complete working context, including dashboard layouts, widgets, workflow stages, selected components, notes, zoom levels, and unsaved changes.

The platform supports real-time synchronization, offline editing, automatic recovery, and conflict resolution across connected devices.

## ❗ Problem Statement

Modern web applications often lose users' working state when they switch devices, lose internet connectivity, close browsers, or encounter crashes. This results in lost unsaved work, interrupted workflows, and repeated effort.

The challenge is to build a web application that can capture, synchronize, and reconstruct the user's complete operational state across devices and network interruptions.

## 💡 Proposed Solution

StateSync Web provides a dashboard editor that continuously captures and synchronizes the user's working state.

Users can create or join a session across devices and resume their work seamlessly. During offline conditions, changes are stored locally and synchronized once connectivity is restored. A conflict resolution mechanism allows users to choose which version of the state should be retained.

## ✨ Key Features

- **Cross-Device State Recovery:** Resume work across connected devices.
- **Real-Time Synchronization:** Changes are reflected across active sessions.
- **Offline Editing:** Continue working without an active connection.
- **Automatic State Restoration:** Restore dashboard layouts and unfinished workflows.
- **Conflict Resolution:** Compare competing versions and select the preferred state.
- **Dashboard Editor:** Create and customize dashboards using different widgets.
- **Workflow Tracking:** Move through Planning, Designing, Editing, Reviewing, and Publishing stages.
- **Session Management:** Create new sessions or join existing sessions using a unique Session ID.
- **Local Change Queue:** Store pending offline changes using localStorage.

## 🛠️ Technologies Used

| Category                | Technology                  |
| ----------------------- | --------------------------- |
| Frontend                | React 19                    |
| Backend                 | Node.js                     |
| Backend Framework       | Express.js                  |
| Real-Time Communication | WebSocket (ws)              |
| Database                | lowdb (JSON-based database) |
| Offline Storage         | localStorage                |
| API Communication       | REST API                    |
| Programming Languages   | JavaScript, HTML, CSS       |
| Development Tools       | npm, concurrently           |

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User / Device A] --> B[React Frontend]
    C[User / Device B] --> D[React Frontend]

    B --> E[Node.js + Express Backend]
    D --> E

    E --> F[REST API]
    E --> G[WebSocket Server]

    F --> H[lowdb JSON Database]
    G --> B
    G --> D

    B --> I[localStorage Offline Queue]
    D --> J[localStorage Offline Queue]

    I --> E
    J --> E
```

### Workflow

1. User creates a new session.
2. A unique Session ID is generated.
3. The user edits the dashboard and changes are captured.
4. State is stored and synchronized through the backend.
5. Another device joins using the same Session ID.
6. The working state is reconstructed on the second device.
7. Offline changes are queued locally and synchronized after reconnection.
8. Conflicting changes can be resolved through the conflict resolution interface.

## 📂 Project Structure

```text
StateSync-Web/
│
├── server/
│   ├── index.js
│   └── db.js
│
├── client/
│   ├── src/
│   │   ├── App.js
│   │   ├── sync.js
│   │   ├── storage.js
│   │   ├── App.css
│   │   └── components/
│   │       ├── SessionPanel.js
│   │       ├── StatusBar.js
│   │       ├── Dashboard.js
│   │       └── ConflictModal.js
│   │
│   └── package.json
│
├── package.json
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

- Node.js v16 or higher
- npm v8 or higher
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/dhrru/SpectoV_StateSync_webb.git
cd SpectoV_StateSync_webb
```

### Step 2: Install Dependencies

Install backend dependencies:

```bash
npm install
```

Install frontend dependencies:

```bash
cd client
npm install
cd ..
```

Alternatively, if the root project provides the installation shortcut:

```bash
npm run install:all
```

### Step 3: Run the Application

From the root project directory:

```bash
npm run dev
```

The application starts the following services:

| Service  | Port | URL                                            |
| -------- | ---- | ---------------------------------------------- |
| Frontend | 3000 | [http://localhost:3000](http://localhost:3000) |
| Backend  | 3001 | [http://localhost:3001](http://localhost:3001) |

Open the frontend in your browser:

[http://localhost:3000](http://localhost:3000)

## 🚀 How to Use

1. Open the application in your browser.
2. Click **New Session** to create a session.
3. Copy the generated Session ID.
4. Add widgets and customize your dashboard.
5. Change the workflow stage, add notes, and modify the zoom level.
6. Open the application on another browser or device.
7. Join the same session using the Session ID.
8. Observe the synchronized working state.
9. Test offline editing and reconnect to synchronize pending changes.
10. Test conflict resolution when competing changes are detected.

## 🎯 Expected Impact

- Reduces loss of unfinished work.
- Improves productivity and workflow continuity.
- Enables seamless transitions between devices.
- Minimizes repeated effort after interruptions.
- Provides a better user experience during network failures.

## 🔗 Project Links

- **GitHub Repository:** [SpectoV_StateSync_webb](https://github.com/dhrru/SpectoV_StateSync_webb)
- **Demo Video:** [Add your YouTube video link here]

## 👨‍💻 Hackathon Information

| Detail        | Information                     |
| ------------- | ------------------------------- |
| Hackathon     | SpectoV                         |
| Project Name  | StateSync Web                   |
| Project ID    | 01SNH-WD-01                     |
| Track         | Web Development                 |
| Participation | Individual                      |
| Project Theme | Websites That Resume Themselves |

---

\<p align="center">
&#x20; \<b>StateSync Web — Resume your work, not just your data.\</b>
\</p>
