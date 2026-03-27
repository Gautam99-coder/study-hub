# 🎓 StudyHub

**StudyHub** is a modern, full-stack web application designed to connect students, facilitate collaborative study groups, and streamline academic resource sharing. Built with a sleek, dark-themed glassmorphic UI, it provides a premium learning experience free from distractions.

---

## 🚀 Features

### 🌟 For Students
*   **Secure Authentication:** OTP-based password recovery via email (`nodemailer`) and robust JWT session management.
*   **Study Groups:** Create, join, and manage private or public study groups. Filter groups by academic stream/subject.
*   **Resource Center:** Share and download study materials (PDFs, links, notes) securely.
*   **Live Discussions:** Real-time chat integration within study groups and resource comment sections.
*   **Personal Dashboard:** A tailored homepage acting as a central hub for all joined groups and recent activity.
*   **Premium UI/UX:** Stunning dark mode, glassmorphic design, smooth micro-animations, mobile-first responsive layouts, and skeleton loading screens.

### 🛡️ For Administrators
*   **Management Dashboard:** A dedicated command center to monitor platform health.
*   **User Moderation:** Ban/unban users and reset passwords if requested.
*   **Content Control:** Edit, review, or instantly delete inappropriate groups and resources.

---

## 🛠️ Technology Stack

### Frontend
*   **React (v18)** - Core UI framework
*   **React Router Dom** - Client-side routing
*   **Axios** - API communication
*   **CSS3** - Custom Utility & Glassmorphic Design System (No external CSS frameworks required)
*   **React Icons** - Lightweight, consistent iconography
*   **React Hot Toast** - Modern notification popups

### Backend
*   **Node.js & Express** - Core server infrastructure
*   **MongoDB & Mongoose** - NoSQL database and schema modeling
*   **JSON Web Tokens (JWT)** - Secure, stateless authentication
*   **BCrypt.js** - Password hashing
*   **Nodemailer** - SMTP email service for OTP validation

---

## 📋 Installation & Setup

Ensure you have [Node.js](https://nodejs.org/) and [MongoDB](https://www.mongodb.com/try/download/community) installed on your machine.

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/study-hub.git
cd study-hub
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory and configure the following variables:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
SMTP_USER=your_gmail_address@gmail.com
SMTP_PASS=your_gmail_app_password
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd client
npm install
```

Start the React development server:
```bash
npm run dev
```

The application will automatically open in your browser at `http://localhost:3000`.

---

## 📸 Screenshots

*(You can drag and drop your screenshots here once you upload to GitHub!)*

*   **Hero / Landing Page:** `![Hero Section Screenshot]()`
*   **Dashboard:** `![Dashboard Screenshot]()`
*   **Admin Panel:** `![Admin Panel Screenshot]()`

---

## 🤝 Contributing
Contributions, issues, and feature requests are welcome! Feel free to check the issues page.

## 📝 License
This project is open-source and available under the MIT License.
