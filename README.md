# 🚀 TeamPulse – Team Availability Tracker

A modern, interactive, and animated **Team Availability Tracker** designed to monitor team members' availability through a beautiful dashboard. Built with a premium **Dark Glassmorphism UI**, smooth animations, and real-time frontend-backend synchronization.

## ✨ Overview

TeamPulse is a full-stack web application that allows users to monitor and manage team availability. Team members can switch between Available and Unavailable statuses using interactive toggle buttons. Every status change is stored in an SQLite database and reflected dynamically on the dashboard.

The application combines an elegant user interface with practical backend functionality to provide a seamless team management experience.

## 🎨 UI/UX Design

- Premium Dark Glassmorphism design.
- Modern purple, blue, and neon gradient accents.
- Transparent glass-effect cards.
- Smooth transitions and micro-interactions.
- Responsive dashboard layout.
- Elegant typography and consistent spacing.

## 🌟 Key Features

### 📊 Interactive Dashboard
- Displays total team members.
- Shows available and unavailable members.
- Calculates overall team availability percentage.
- Animated statistic counters.
- Dynamic dashboard updates.

### 🔄 Animated Availability Toggles
- Smoothly sliding toggle switches.
- Dynamic green and red status indicators.
- Instant visual status updates.
- Persistent availability changes through SQLite.

### 📈 Animated Availability Progress Ring
- Circular SVG progress indicator.
- Smooth percentage transitions.
- Gradient progress stroke.
- Automatically updates when availability changes.

### 👥 Interactive Team Member Cards
- Displays member names, roles, and email addresses.
- Profile avatars with initials.
- Availability status indicators.
- Smooth hover effects and card animations.
- Last updated timestamps.

### 🔔 Floating Toast Notifications
- Animated success notifications.
- Error notifications.
- Smooth slide-in and fade-out effects.
- Automatic notification dismissal.

### 🔍 Search and Filtering
- Search team members by name.
- Filter all members.
- View available members.
- View unavailable members.
- Dynamic result updates without page reload.

### ⚡ Backend Integration
- Python Flask REST API.
- SQLite database integration.
- Fetch API communication.
- Persistent Boolean availability values.
- Error handling and state synchronization.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling, glassmorphism and animations |
| JavaScript | Interactions and dynamic rendering |
| Python | Backend programming |
| Flask | REST API development |
| SQLite | Database management |
| Fetch API | Frontend-backend communication |
| SVG | Animated progress ring |

## 📂 Project Structure

```text
TeamPulse/
│
├── app.py
├── database.py
├── requirements.txt
├── teampulse.db
│
├── templates/
│   └── index.html
│
└── static/
    ├── css/
    │   └── style.css
    │
    ├── js/
    │   └── script.js
    │
    └── images/
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project Folder

```bash
cd TeamPulse
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Application

```bash
python app.py
```

### 5. Open in Browser

```text
http://127.0.0.1:5000/
```

The application will initialize the SQLite database and display the TeamPulse dashboard.

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/members` | Retrieve team members |
| POST | `/api/members` | Add a team member |
| PATCH | `/api/members/<id>` | Update availability |
| DELETE | `/api/members/<id>` | Delete a team member |

## 🗄️ Database

TeamPulse uses SQLite to store team member information.

**Team Members Table:**

- `id` – Unique member ID.
- `name` – Team member name.
- `role` – Job designation.
- `email` – Email address.
- `is_available` – Boolean availability status.
- `updated_at` – Last updated timestamp.

Availability values are stored as `1` (Available) or `0` (Unavailable).

## 📱 Responsive Design

The dashboard is designed to work across:

- Desktop computers
- Laptops
- Tablets
- Mobile devices

## 🎯 Project Objectives

- Understand frontend-backend communication.
- Implement REST API integration using Flask.
- Work with Boolean values in a database.
- Synchronize frontend state with backend data.
- Implement conditional rendering.
- Develop interactive and animated UI components.
- Understand database persistence and CRUD operations.

## 🚀 Future Enhancements

- User authentication and authorization.
- Individual team member profiles.
- Real-time updates using WebSockets.
- Team availability calendar.
- Advanced analytics and reports.
- Role-based access control.
- Export team availability reports.

## 👩‍💻 Author

Developed as part of **Task 5 – Team Availability Tracker**.

---

⭐ If you find this project interesting, consider giving the repository a star!

**TeamPulse – Stay Connected. Know Who's Available.**
