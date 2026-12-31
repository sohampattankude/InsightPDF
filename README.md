---
title: InsightPDF API
emoji: 📄
colorFrom: blue
colorTo: green
sdk: gradio
sdk_version: "4.44.0"
app_file: app.py
pinned: false
---

# InsightPDF: chat with the text and images in a PDF

A full-stack app for asking questions about a PDF in plain language. It searches both the text and the images of the document, then answers with GPT-4o-mini.

## How it works

1. You upload a PDF. PyMuPDF extracts its text and images.
2. CLIP (`openai/clip-vit-base-patch32`) embeds text chunks and images into one vector space.
3. FAISS retrieves the closest text and images for your question.
4. GPT-4o-mini answers using what was retrieved.

## Tech stack

- **Backend:** Python, FastAPI, LangChain, CLIP (Transformers), FAISS, PyMuPDF, PostgreSQL
- **Frontend:** React
- **Deployment files:** Dockerfile, Procfile

## Run it locally

Backend:

```bash
pip install -r requirements.txt
cp .env.example .env   # add your OpenAI key, database URL and email settings
uvicorn api:app --reload
```

Frontend:

```bash
cd frontend
npm install
cp .env.example .env
npm start
```
