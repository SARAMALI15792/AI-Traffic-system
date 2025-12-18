![Project Preview](screenshots/sample.png)

# AI Traffic Violation Detection System

## Overview
The AI Traffic Violation Detection System is a comprehensive application designed to automatically detect traffic violations using Computer Vision and Artificial Intelligence. The system processes images/video to identify violations, manages vehicle owner information, maintains a history of violations, and includes an interactive AI Chat Agent for user queries.

## 🚀 Features
- **Traffic Violation Detection**: innovative detection of violations using OpenCV and computer vision techniques.
- **Vehicle Owner Management**: Register and manage vehicle owners.
- **Violation History**: Detailed logs and history of all detected violations.
- **AI Chat Agent**: Interactive AI assistant powered by OpenAI for system queries and support.
- **Authentication**: Secure user authentication system.
- **Modern Dashboard**: A responsive and user-friendly frontend built with Next.js.

## 🛠 Tech Stack

### Backend
- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **Language**: Python 3.13+
- **Database**: SQLite (managed via SQLAlchemy)
- **AI/ML**: 
  - OpenCV (Computer Vision)
  - Pillow (Image Processing)
  - Pytesseract (OCR)
  - OpenAI API (Chat Agent)
- **Package Management**: `uv` (modern Python package installer)

### Frontend
- **Framework**: [Next.js 16](https://nextjs.org/) (React Framework)
- **Language**: TypeScript
- **Styling**: CSS / CSS Modules
- **State Management**: React Hooks

## 📂 Project Structure

```
ai_traffic/
├── backend/            # FastAPI Backend
│   ├── api/            # API Routes (auth, owners, detection, etc.)
│   ├── models/         # Database Models
│   ├── services/       # Business Logic
│   ├── schemas/        # Pydantic Schemas
│   ├── config.py       # Configuration & Settings
│   ├── main.py         # Entry point
│   └── pyproject.toml  # Python Dependencies
├── frontend/           # Next.js Frontend
│   ├── src/            # Source code
│   ├── public/         # Static assets
│   ├── package.json    # Node.js Dependencies
│   └── next.config.ts  # Next.js Config
├── database/           # SQLite Database location
├── uploads/            # Directory for uploaded/processed images
└── README.md           # Project Documentation
```

## ⚙️ Installation & Setup

### Prerequisites
- Python 3.13 or higher
- Node.js (v18 or higher recommended)
- `uv` (recommended for Python) or `pip`

### 1. Backend Setup

Navigate to the backend directory:
```bash
cd backend
```

**Using `uv` (Recommended):**
```bash
# Sync dependencies
uv sync

# Run the server
uv run main.py
```

**Using `pip`:**
```bash
# Create virtual environment
python -m venv venv
# Activate it (Windows)
.\venv\Scripts\activate
# Activate it (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
# (Note: If requirements.txt is missing, you can generate it from pyproject.toml or install deps manually)
pip install fastapi "uvicorn[standard]" sqlalchemy opencv-python pillow pytesseract openai openai-agents python-multipart python-jose[cryptography] passlib[bcrypt] python-dotenv
```

Start the Backend Server:
```bash
uvicorn main:app --reload
```
The backend API will be available at `http://localhost:8000`.  
API Documentation (Swagger UI): `http://localhost:8000/docs`

### 2. Frontend Setup

Navigate to the frontend directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Start the Development Server:
```bash
npm run dev
```
The frontend will be available at `http://localhost:3000`.

## 🔐 Environment Variables
Create a `.env` file in the `backend/` directory with the following variables (defaults shown in `config.py`):

```env
# Database
DATABASE_URL=sqlite:///../database/traffic.db

# File Uploads
UPLOAD_DIR=../uploads

# Security
SECRET_KEY=your-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60

# AI Configuration
OPENAI_API_KEY=your-openai-api-key-here

# SMTP (Email) Settings (Optional)
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

## 📝 Usage
1. **Start the Backend**: Ensure the backend server is running on port 8000.
2. **Start the Frontend**: Ensure the frontend dev server is running on port 3000.
3. **Login**: Access the web interface and log in.
4. **Detect Violations**: Upload images/video to detect violations.
5. **Manage Owners**: Add or update vehicle owner details.
6. **Chat Agent**: Use the chat interface to ask questions about the system or traffic data.

## 🤝 Contributing
Feel free to open issues or submit pull requests for any improvements!
