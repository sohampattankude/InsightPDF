# Entry point for the Hugging Face Space. Locally, use `uvicorn api:app`.
from api import app, init_db

if __name__ == "__main__":
    init_db()
    app.launch(server_name="0.0.0.0", server_port=7860, ssr_mode=False)
