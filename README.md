# PlagioGuard

PlagioGuard is an AI-assisted plagiarism checker that combines textual similarity and semantic matching. It provides a React frontend and a FastAPI backend for checking documents against uploaded reference documents.

## Features

- Text extraction from TXT, DOCX, and PDF files
- N-gram and TF-IDF textual matching
- Sentence-BERT semantic matching
- Category-specific detection profiles
- Reference document libraries
- React-based results dashboard

## Project Structure

```text
PlagioGuard/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── services/
├── frontend/
│   ├── src/
│   └── package.json
├── run.bat
└── README.md
```

## Requirements

- Windows with Python 3.10 or newer
- Node.js 18 or newer
- npm

## Installation

Run `run.bat` and choose **[3] Install All Dependencies**, or install the components separately.

### Frontend

```powershell
cd frontend
npm install
```

### Backend

```powershell
cd backend
python -m pip install -r requirements.txt
```

## Running the Application

### Using run.bat

Double-click `run.bat`, then choose:

- **[1]** to start the frontend
- **[2]** to start the backend
- **[3]** to install dependencies
- **[4]** to stop both servers

### Running manually

Start the backend:

```powershell
cd backend
python main.py
```

The API will be available at `http://localhost:8000`, with interactive documentation at `http://localhost:8000/docs`.

Start the frontend in a separate terminal:

```powershell
cd frontend
npx vite --host
```

The frontend will be available at `http://localhost:5173` when started manually, or `http://localhost:3000` with `run.bat`.

## API Overview

- `GET /` - backend health and reference-document count
- `POST /api/reference` - upload a reference document
- `GET /api/references` - list uploaded reference documents
- `DELETE /api/references` - clear a reference category
- `POST /api/check` - check text or a document for matches

## License

This project is licensed under the [MIT License](LICENSE).
