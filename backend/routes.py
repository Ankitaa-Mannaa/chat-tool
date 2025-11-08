from flask import Blueprint, request, jsonify
from sqlalchemy import text
from db import Base, engine, SessionLocal
from models import Message
from tools import send_message_tool, show_data_tool
from intent import classify_with_llm

# Define Blueprint
routes = Blueprint("routes", __name__)

# --- DB init (create tables on first run) ---
Base.metadata.create_all(bind=engine)

# --- Tool registry ---
TOOLS = {
    "send_message": send_message_tool,
    "show_data": show_data_tool,
}

@routes.get("/api/health")
def health():
    """Health check route."""
    with SessionLocal() as db:
        db.execute(text("SELECT 1"))
    return {"ok": True, "service": "toolbot-backend"}

@routes.post("/api/chat")
def chat():
    """Accepts { message: string } and dispatches to tools via LLM intent extraction."""
    data = request.get_json(silent=True) or {}
    user_input = (data.get("message") or "").strip()
    if not user_input:
        return jsonify({"ok": False, "error": "Empty message"}), 400

    # 1 classify
    parsed = classify_with_llm(user_input)
    intent = parsed.get("intent", "unknown")
    args = parsed.get("args", {})

    # 2 route to tool
    if intent in TOOLS:
        result = TOOLS[intent](args)
    elif intent == "answer":
        # Handle general questions here
        result = {
            "ok": True,
            "tool": "answer",
            "result": args.get("content", "I'm not sure how to answer that.")
        }
    else:
        result = {
            "ok": False,
            "tool": "none",
            "result": "I didn't understand. Try: 'send message ...' or 'show me data'."
        }

    # 3 return
    return jsonify({
        "ok": True,
        "intent": intent,
        "args": args,
        "tool_result": result
    })

@routes.get("/api/messages")
def list_messages():
    """Returns latest stored messages."""
    limit = int(request.args.get("limit", 20))
    with SessionLocal() as db:
        rows = db.query(Message).order_by(Message.created_at.desc()).limit(limit).all()
        out = [
            {
                "id": r.id,
                "receiver": r.receiver,
                "content": r.content,
                "created_at": str(r.created_at)
            }
            for r in rows
        ]
    return jsonify({"ok": True, "data": out})
