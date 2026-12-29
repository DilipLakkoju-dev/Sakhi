from pathlib import Path
import streamlit as st

st.set_page_config(page_title="Pusteblume", layout="wide")
st.markdown(
    "<style>.block-container{padding:0;max-width:100%}header,footer{display:none}</style>",
    unsafe_allow_html=True,
)

# Put all the scripts into one HTML page, then show it in a frame
root = Path(__file__).parent
page = (root / "index.html").read_text(encoding="utf-8")
for name in ["engine.js", "text.js", "rig.js", "main.js"]:
    code = (root / name).read_text(encoding="utf-8")
    page = page.replace(f'<script src="{name}"></script>', f"<script>{code}</script>")

st.iframe(page, height=750)
