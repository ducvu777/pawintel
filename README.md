# PawIntel AI Portal 🐾

PawIntel is a modern, AI-driven web application designed to help users identify dog breeds, explore a comprehensive dog encyclopedia, and locate nearby veterinary clinics. Built with a focus on premium UI/UX, it features a unique "Dark Glassmorphism" design system.

## 🚀 Features

- **AI Breed Scanner**: Upload a photo of any dog to instantly identify its breed using advanced AI integration. Features a 2-column drag-and-drop interface.
- **Dog Encyclopedia**: A comprehensive, database-driven grid of dog breeds. Features an exclusive "Interactive Glassmorphism Overlay" that reveals detailed information (Origin, Life Expectancy, Behavior) on hover.
- **Dynamic Data Loading**: Real-time data fetching from a local MySQL database with seamless loading animations.
- **PawBot (AI Chatbot)**: A floating smart assistant ready to answer questions about dog care and breeds.

## 🛠️ Technology Stack

- **Frontend**: ReactJS (Vite), React Router, CSS3 (Glassmorphism UI).
- **Backend**: Node.js, Express.js.
- **Database**: MySQL 8.0 (mysql2 connection pool).
- **APIs**: Dog CEO API (for dynamic imagery), Custom internal REST APIs.

## 💻 Hardware & Software Requirements

### Hardware Requirements
- **Processor (CPU)**: Minimum Core i3 (or equivalent), recommended Core i5/i7 for smooth development.
- **Memory (RAM)**: Minimum 4GB, recommended 8GB or higher.
- **Storage**: At least 500MB of free disk space.

### Software Requirements
- **Operating System**: Windows 10/11, macOS, or Linux.
- **Runtime Environment**: Node.js (v16.0.0 or higher recommended).
- **Database Server**: MySQL Server 8.0+ and MySQL Workbench.
- **Code Editor**: Visual Studio Code (recommended).

## 📦 Required Modules (Dependencies)

Before running the project, you must install the required Node.js modules.

**Backend Modules (Root folder):**
- `express`: Web framework for Node.js
- `mysql2`: MySQL client for Node.js with Promise support
- `dotenv`: Loads environment variables from `.env` file
- `cors`: Allows Cross-Origin Resource Sharing

**Frontend Modules (client/ folder):**
- `react`, `react-dom`: Core React libraries
- `react-router-dom`: Routing for the Single Page Application
- `vite`: Fast frontend build tool
## ⚙️ Installation & Setup

1. **Clone the repository** (or navigate to the project directory).
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Database Setup**:
   - Open MySQL Workbench.
   - Run the script located at `database/setup.sql` to create the `pawintel_db` and insert sample data.
4. **Environment Variables**:
   - Rename `.env.example` to `.env` (or create one).
   - Add your database credentials:
     ```env
     DB_HOST=localhost
     DB_USER=root
     DB_PASSWORD=your_mysql_password
     DB_NAME=pawintel_db
     PORT=3000
     ```
5. **Start the server**:
   ```bash
   node server.js
   ```
6. **View the app**: Open your browser and go to `http://localhost:3000`

## 🎨 Design Philosophy

PawIntel utilizes a "Dark Glassmorphism" design language to convey a futuristic, AI-centric vibe while remaining warm and welcoming for pet lovers. 
- **Colors**: Deep Navy backgrounds (`#0f172a`), Amber/Gold accents (`#f59e0b`), and clean white text.
- **Interactions**: Smooth 3D hover effects, masonry grids, and cascading load animations for a native-app feel.
