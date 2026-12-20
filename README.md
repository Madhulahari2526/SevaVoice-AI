# SevaVoice AI 🎓

### AI-Powered Scholarship Guidance Assistant

SevaVoice AI is an AI-powered scholarship guidance platform designed to help students discover scholarship opportunities, understand eligibility criteria, and access educational support through a user-friendly interface.

## 🚀 Features

- **Scholarship Guidance:** Helps students explore scholarship information.
- **Eligibility Support:** Provides guidance on scholarship eligibility criteria.
- **Student Information:** Collects relevant student details for guidance.
- **User-Friendly Interface:** Simple and easy-to-use platform.
- **Voice Interaction:** Supports voice-based interaction where available.
- **Readiness Report:** Generates a downloadable student readiness report.

## 🛠️ Technologies Used

- **Frontend:** React
- **Backend:** Python
- **Backend Framework:** FastAPI
- **API:** REST API
- **Development Tools:** Visual Studio Code, Git, GitHub

## 📁 Project Structure

```text
SevaVoice_AI/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   └── retrieval.py
│   ├── requirements.txt
│   └── venv/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SevaVoice_AI
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
python -m uvicorn app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open a new terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal to access the application.

## 🎯 Project Objective

The objective of SevaVoice AI is to simplify scholarship discovery and guidance by helping students understand scholarship opportunities and eligibility requirements through an accessible digital platform.

## 🔮 Future Enhancements

- Integration with live AI services.
- Scholarship database integration.
- Personalized scholarship recommendations.
- Multilingual voice assistance.
- Scholarship application tracking.
- Student notification system.

## 👩‍💻 Developer

**Madhu Lahari**

Artificial Intelligence and Machine Learning Student

## 📌 Project

**SevaVoice AI – Making Scholarship Guidance Accessible to Every Student.**
