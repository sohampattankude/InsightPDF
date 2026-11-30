import gradio as gr
from api import app  # our FastAPI app

# Minimal Gradio UI — required for HF Spaces Gradio SDK
with gr.Blocks(title="InsightPDF API") as demo:
    gr.Markdown("## 📄 InsightPDF Backend API")
    gr.Markdown("✅ API is running. Use the React frontend to interact with this backend.")

# Mount Gradio onto our FastAPI app — HF Spaces serves this on port 7860
app = gr.mount_gradio_app(app, demo, path="/ui")
