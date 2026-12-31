<div align="center">

# InsightPDF

**Chat with the text *and* the images in your PDFs.**

[![Live demo](https://img.shields.io/badge/Live_demo-Open_InsightPDF-6366f1?style=for-the-badge)](https://sohampattankude-insightpdf-api.hf.space)

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![PyTorch](https://img.shields.io/badge/CLIP-PyTorch-EE4C2C?logo=pytorch&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)

</div>

![Asking InsightPDF about a chart in a PDF](docs/chat.png)

Most PDF chat tools only read the text. InsightPDF also looks at the pictures, so you can ask about a chart and get an answer that comes from the chart itself.

**Try it:** [sohampattankude-insightpdf-api.hf.space](https://sohampattankude-insightpdf-api.hf.space). Create a free account, upload a PDF and ask away. The site runs on free hosting and sleeps when nobody is using it, so the first visit can take a few minutes to load.

## Features

- **Text and image search:** finds the passages and pictures that best match your question.
- **Grounded answers:** the AI is told to answer only from your document, and to say so when the answer isn't there.
- **Side-by-side view:** read the PDF and chat about it on one screen.
- **Export:** download the PDF together with your questions and answers.
- **Accounts:** a login, daily limits on the free plan, and an admin page for coupons.

## How it works

```mermaid
flowchart LR
    A[PDF] --> B[PyMuPDF<br/>text and images]
    B --> C[CLIP embeddings]
    C --> D[(FAISS<br/>text index)]
    C --> E[(FAISS<br/>image index)]
    Q[Question] --> F[CLIP text embedding]
    F --> D
    F --> E
    D --> G[Gemini]
    E --> G
    G --> H[Answer]
```

1. PyMuPDF pulls the text and images out of the PDF.
2. CLIP turns text chunks and images into vectors in the same space, so a written question can match a picture.
3. FAISS finds the closest text chunks and images. They have separate indexes, because CLIP scores text against text much higher than text against images, and a single index would rarely return an image.
4. Gemini reads the matching text and images and writes the answer.

## Screenshots

| Upload | Login |
| --- | --- |
| ![Upload page](docs/upload.png) | ![Login page](docs/login.png) |

## Tech stack

| Part | Built with |
| --- | --- |
| Frontend | React, React Router, Axios |
| Backend | FastAPI, LangChain |
| Search | CLIP (`openai/clip-vit-base-patch32`), FAISS |
| Answers | Google Gemini |
| Database | PostgreSQL on Neon |
| Hosting | Hugging Face Spaces |

## Security

- Secrets are read from environment variables, and passwords are stored as scrypt hashes.
- Uploading, asking and exporting need a login, and each PDF is tied to the account that uploaded it.
- Admin routes need the admin login.
- Logins, sign-ups, uploads and questions are rate limited.
- Only the app's own paths are reachable, with a content security policy and upload size limits.

Please don't upload confidential documents: they are processed by a free AI service.

## Run it locally

You need Python 3.12 or newer, Node.js, a PostgreSQL database and a free [Gemini API key](https://aistudio.google.com/apikey).

**Backend**

```bash
git clone https://github.com/sohampattankude/InsightPDF.git
cd InsightPDF
pip install -r requirements.txt
cp .env.example .env   # then fill in your key, database URL and admin login
uvicorn api:app --reload
```

**Frontend**, in a second terminal

```bash
cd frontend
npm install
npm start
```

Then open <http://localhost:3000>.
