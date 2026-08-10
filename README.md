# PawIntel AI Portal 🐾

PawIntel is an AI-driven dynamic web application designed to provide users with personalized, intelligent, and interactive information related to puppies and dogs. 

Traditional pet websites generally provide static information. PawIntel solves this by integrating Machine Learning, Natural Language Processing, and Computer Vision to create a smart and engaging user experience.

## ✨ Features

- 🤖 **AI Chatbot Assistant:** Powered by Groq API (Llama 3) for real-time pet care assistance, training guidance, and nutrition recommendations.
- 📷 **AI Dog Breed Scanner:** Upload an image of a dog, and our AI (Powered by Google Gemini Vision) will instantly identify its breed.
- 🐶 **Dynamic Encyclopedia:** Explore different dog breeds, their behavior, life expectancy, and care requirements.
- 🏥 **Vet Locator (Upcoming):** Suggest nearby pet clinics based on your location.
- 💡 **Personalized Recommendations (Upcoming):** Get breed suggestions tailored to your home size, lifestyle, and climate.

## 🛠️ Technology Stack

- **Frontend:** React.js, Vite, HTML/CSS (Glassmorphism UI)
- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **AI Integration:** Google Gemini API (Vision), Groq API (NLP)
- **Dependencies:** `multer` (File upload), `cors`, `dotenv`, `@google/generative-ai`

## ⚙️ Hardware & Software Requirements

- **Hardware:** Intel Core i5/i7 Processor, 8GB RAM, 500GB SSD, Internet Connectivity.
- **Software:** Node.js (v18+), MySQL Server (XAMPP/WAMP), Modern Web Browser (Chrome/Edge).

---

## 🚀 Installation Instructions

Follow these steps to run the PawIntel project on your local machine.

### 1. Clone the repository
Extract the project ZIP file or clone the repository to your local machine.

### 2. Install Dependencies
Open your terminal in the root folder of the project (`pawintel/`) and run:
```bash
npm install
```
Then, navigate to the client folder and install frontend dependencies:
```bash
cd client
npm install
```

### 3. Setup the Database
1. Make sure your MySQL server (e.g., XAMPP) is running.
2. The application will automatically create the `pawintel_db` database and the required tables when you start the server for the first time.

### 4. Setup Environment Variables
In the root directory, create a file named `.env` and add your database credentials and API keys:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=pawintel_db
PORT=3000

# AI API Keys
GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

### 5. Run the Application
Open a terminal in the root directory of the project and run the following command to start both the Backend and Frontend concurrently:
```bash
npm run dev
```

The application will be available at:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:3000`

---

## 👥 Team Delegation

- **Team Leader / Main Dev:** Setup Architecture, React Frontend, Express Backend, MySQL Initialization, AI Chatbot (Groq), AI Scanner (Gemini).
- **Frontend / Fullstack Dev:** UI/UX for Encyclopedia, Quiz forms for Recommendations, Vet Locator integration.
- **Database & Content:** Design schema, collect 20-30 dog breeds data, prepare 50 test images.
- **Business Analyst / Documentation:** Create Project Report (Flowcharts, DFDs), format this README, and record Demo Video.

---
*Created as an IT educational project demonstrating the integration of AI technologies with modern web development.*
