#!/usr/bin/env python3
"""
Analyze repo files using a static prompt and Gemini API.
Outputs analysis.json mapping filepath -> 4-line summary (in French).
"""

import os
import time
import json
import requests
from pathlib import Path
from dotenv import load_dotenv
from tqdm import tqdm

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = os.getenv("MODEL_NAME", "gemini-2.5-flash")
ROOT_DIR = os.getenv("ROOT_DIR", "./element-web")
OUTPUT_FILE = os.getenv("OUTPUT_FILE", "analysis.json")

# Exclusions and allowed file extensions
EXCLUDE_DIRS = {"node_modules", ".git", "dist", "build", "__pycache__", "images", "venv"}
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".gif", ".svg", ".webp", ".ico"}
CODE_EXTS = {".js", ".ts", ".jsx", ".tsx", ".json"}

# Static system prompt (French, 4-line requirement)so 
SYSTEM_PROMPT = (
    "Tu es un expert en architecture logicielle et en sécurité.\n"
    "Analyse le fichier fourni et produis exactement 4 lignes, en français, chacune courte :\n"
    "1) Rôle principal du fichier (fonction globale),\n"
    "2) Risques de sécurité détectés ou absence de risques,\n"
    "3) Faisabilité d'intégrer du TTS/STT ou un agent (si applicable),\n"
    "4) Points du backend/frontend à modifier pour rendre Skiris agent-native.\n"
    "Sois très précis, clair, concis, et réfère-toi au code si nécessaire."
)

def list_code_files(root: str):
    files = []
    root_path = Path(root)
    for p in root_path.rglob("*"):
        if p.is_dir():
            if any(part in EXCLUDE_DIRS for part in p.parts):
                continue
        else:
            if any(part in EXCLUDE_DIRS for part in p.parts):
                continue
            if p.suffix.lower() in IMAGE_EXTS:
                continue
            if p.suffix.lower() in CODE_EXTS:
                files.append(p)
    return sorted(files)

def prepare_content(text: str, max_chars=28000):
    if len(text) <= max_chars:
        return text
    head = text[:12000]
    tail = text[-12000:]
    return head + "\n\n/*...TRUNCATED...*/\n\n" + tail

def call_gemini(prompt: str, model: str = MODEL_NAME, api_key: str = GEMINI_API_KEY, timeout=30):
    if not api_key:
        raise ValueError("GEMINI_API_KEY not set in environment")
    url = f"https://generativeai.googleapis.com/v1/models/{model}:generate"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json; charset=utf-8",
    }
    body = {
        "prompt": {"text": prompt},
        "temperature": 0.0,
        "max_output_tokens": 512
    }
    resp = requests.post(url, headers=headers, json=body, timeout=timeout)
    if resp.status_code != 200:
        raise RuntimeError(f"Gemini API error {resp.status_code}: {resp.text}")
    data = resp.json()
    if "candidates" in data:
        return data["candidates"][0].get("content", "")
    if "output" in data and isinstance(data["output"], dict):
        return data["output"].get("text", "") or json.dumps(data["output"])
    return json.dumps(data)

def analyze_file_with_retry(file_path: Path, attempts=3, backoff=2):
    raw = file_path.read_text(encoding="utf-8", errors="ignore")
    content = prepare_content(raw)
    prompt = (
        SYSTEM_PROMPT
        + "\n\n/* FILEPATH: "
        + str(file_path.relative_to(Path(ROOT_DIR)).as_posix())
        + " */\n\n"
        + content
    )
    for i in range(attempts):
        try:
            return call_gemini(prompt)
        except Exception as e:
            if i + 1 == attempts:
                raise
            time.sleep(backoff * (i + 1))
    return None

def main():
    files = list_code_files(ROOT_DIR)
    print(f"Found {len(files)} code files to analyze (filtered).")
    results = {}

    if Path(OUTPUT_FILE).exists():
        try:
            results = json.loads(Path(OUTPUT_FILE).read_text(encoding="utf-8"))
        except Exception:
            results = {}

    for p in tqdm(files):
        key = str(p.relative_to(Path(ROOT_DIR)).as_posix())
        if key in results:
            continue
        try:
            summary = analyze_file_with_retry(p)
            summary = summary.strip().replace("\r\n", "\n")
            results[key] = summary
            Path(OUTPUT_FILE).write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
            time.sleep(0.3)
        except Exception as e:
            print(f"Failed analyzing {p}: {e}")
            results[key] = f"ERROR: {e}"
            Path(OUTPUT_FILE).write_text(json.dumps(results, indent=2, ensure_ascii=False), encoding="utf-8")
            time.sleep(1.0)

    print("Analysis complete. Results in", OUTPUT_FILE)

if __name__ == "__main__":
    main()
