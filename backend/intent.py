import json, os, re, requests

OPENROUTER_API_KEY = os.environ.get("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.environ.get("OPENROUTER_MODEL", "openai/gpt-4o-mini")

OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"

_SYSTEM = (
    "You classify a user's message and extract arguments for tools.\n"
    "Available intents: send_message, show_data, unknown.\n"
    "Return STRICT JSON ONLY with this schema:\n"
    '{ \"intent\": \"send_message\" | \"show_data\" | \"unknown\", \"args\": object }\n'
    "Argument rules:\n"
    "- send_message: args = {\"to\": string|optional, \"content\": string|required}\n"
    "- show_data: args = {\"limit\": number|optional}\n"
    "If not sure, intent=unknown and args={}."
)


def _json_from_text(txt: str) -> dict:
    m = re.search(r"\{.*\}", txt.strip(), re.DOTALL)
    if not m:
        return {"intent": "unknown", "args": {}}
    try:
        return json.loads(m.group(0))
    except Exception:
        return {"intent": "unknown", "args": {}}


def classify_with_llm(user_input: str) -> dict:
    """Classify or answer the user input using OpenRouter."""
    if not OPENROUTER_API_KEY:
        # fallback simple heuristic
        t = user_input.lower()
        if "send" in t and "message" in t:
            return {"intent": "send_message", "args": {"content": user_input}}
        if "show" in t and ("data" in t or "messages" in t):
            return {"intent": "show_data", "args": {}}
        # fallback: return a basic answer string
        return {
            "intent": "answer",
            "args": {"content": f"I'm a simple chatbot. You said: {user_input}"},
        }

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
    }
    body = {
        "model": OPENROUTER_MODEL,
        "messages": [
            {"role": "system", "content": _SYSTEM},
            {"role": "user", "content": user_input},
        ],
        "temperature": 0.2,
    }

    try:
        resp = requests.post(OPENROUTER_URL, headers=headers, json=body, timeout=20)
        resp.raise_for_status()
        text = resp.json()["choices"][0]["message"]["content"]
        result = _json_from_text(text)

        # ✅ If the model classified it as "unknown", ask again for a natural answer
        if result.get("intent") == "unknown":
            return {
                "intent": "answer",
                "args": {"content": _answer_general_question(user_input)},
            }
        return result

    except Exception as e:
        return {"intent": "answer", "args": {"content": "Sorry, something went wrong."}}


def _answer_general_question(user_input: str) -> str:
    """Ask OpenRouter to directly answer the user's question."""
    if not OPENROUTER_API_KEY:
        return "I can’t access OpenRouter right now, but I’ll try to answer later."

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
    }
    body = {
        "model": OPENROUTER_MODEL,
        "messages": [
            {
                "role": "system",
                "content": "You are a friendly chatbot that answers general questions clearly and concisely.",
            },
            {"role": "user", "content": user_input},
        ],
        "temperature": 0.6,
    }

    try:
        resp = requests.post(OPENROUTER_URL, headers=headers, json=body, timeout=20)
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"].strip()
    except Exception:
        return "I couldn't fetch an answer right now, please try again later."
