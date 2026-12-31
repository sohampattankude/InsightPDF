---
title: InsightPDF
emoji: 📄
colorFrom: blue
colorTo: green
sdk: gradio
sdk_version: "6.34.0"
python_version: "3.12.12"
app_file: app.py
pinned: false
---

# InsightPDF: chat with the text and images in a PDF

A full-stack app for asking questions about a PDF in plain language. It searches both the text and the images of the document, then answers with Gemini.

## How it works

1. You upload a PDF. PyMuPDF extracts its text and images.
2. CLIP (`openai/clip-vit-base-patch32`) embeds text chunks and images into one vector space.
3. FAISS retrieves the closest text and images for your question.
4. Gemini (free tier) answers using what was retrieved.

## Tech stack

- **Backend:** Python, FastAPI, LangChain, CLIP (Transformers), FAISS, PyMuPDF, PostgreSQL
- **Frontend:** React
- **Hosting:** Hugging Face Space, which serves the built React site and the API together

## Run it locally

Backend:

```bash
pip install -r requirements.txt
cp .env.example .env   # add your free Gemini key, database URL and admin login
uvicorn api:app --reload
```

Frontend:

```bash
cd frontend
npm install
cp .env.example .env
npm start
```

## Security

- Secrets come from environment variables only (see `.env.example`); passwords are stored as scrypt hashes.
- Admin routes need the admin login. Logins, sign-ups, uploads and questions are rate limited, and using the app needs an account.
- Only listed paths are reachable, with a content security policy and upload size limits.
