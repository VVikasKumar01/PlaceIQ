# PlaceIQ: Campus Placement Intelligence Platform

PlaceIQ is an AI-powered ecosystem designed to bridge the gap between students, institutes, and recruiters. It leverages state-of-the-art LLMs via the **Groq API** to provide personalized career guidance, automated assessments, and mock interviews.

## 🚀 Key Features

### 👨‍🎓 Student Portal
- **AI-Powered Assessments**: Practice tests for Aptitude, Technical, and Verbal Ability with real-time feedback.
- **Profile Analysis**: placement probability scoring, tier classification (Dream/Core/Safe), and automated credibility checks.
- **Smart Roadmaps**: Personalized 3-month action plans featuring free courses and internship resources.
- **AI Mock Interviews**: Conversational technical interview simulations with performance evaluation.
- **Alternative Role Recommendations**: AI-driven suggestions for career paths based on detected strengths.

### 🏛️ Institute & Company Portals
- **Placement Analytics**: Visual dashboards for tracking student performance and batch eligibility.
- **Smart Filters**: Identify top candidates matching specific company criteria.
- **Resume Parsing**: Automated extraction of structured data from resumes for faster evaluation.

## 🛠️ Tech Stack

- **Frontend**: Modern HTML5, Vanilla CSS3 (Custom Design System), JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **AI/LLM**: Groq SDK (Model: `meta-llama/llama-4-scout-17b-16e-instruct`)
- **Authentication**: JWT (JSON Web Tokens)
- **Visualization**: Chart.js

## ⚙️ Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB instance (Local or Atlas)
- Groq API Key

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/VVikasKumar01/PlaceIQ.git
   cd PlaceIQ/backend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env` file in the `backend` directory:
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   GROQ_API_KEY=your_groq_api_key
   ```

4. **Run the server**:
   ```bash
   node server.js
   ```

5. **Launch Frontend**:
   Open `placeiq-platform.html` in your browser.

## 🧠 AI Architecture

The platform uses a **Robust JSON Extraction Logic** to handle conversational LLM outputs. This ensures that even if the AI provides extra context, the system reliably extracts and parses the core data for assessments and roadmaps.

---
Built for the Hackathon | PlaceIQ Team
