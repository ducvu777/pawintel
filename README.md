# PawIntel AI Portal 🐾

PawIntel is a modern, AI-driven web application designed to help users identify dog breeds, explore a comprehensive dog encyclopedia, and locate nearby veterinary clinics. Built with a focus on premium UI/UX, it features a unique "Dark Glassmorphism" design system.

## 🚀 Features

- **AI Breed Scanner**: Upload a photo of any dog to instantly identify its breed using advanced AI integration. Features a 2-column drag-and-drop interface.
- **Dog Encyclopedia**: A comprehensive, database-driven grid of dog breeds. Features an exclusive "Interactive Glassmorphism Overlay" that reveals detailed information (Origin, Life Expectancy, Behavior) on hover.
- **Dynamic Data Loading**: Real-time data fetching from a local MySQL database with seamless loading animations.
- **PawBot (AI Chatbot)**: A floating smart assistant ready to answer questions about dog care and breeds.

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3 (Glassmorphism UI), Vanilla JavaScript, EJS (Embedded JavaScript templating).
- **Backend**: Node.js, Express.js.
- **Database**: MySQL 8.0 (mysql2 connection pool).
- **APIs**: Dog CEO API (for dynamic imagery), Custom internal APIs.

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
