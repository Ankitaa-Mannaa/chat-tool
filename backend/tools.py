from sqlalchemy import select, desc
from db import SessionLocal
from models import Message

def send_message_tool(args: dict) -> dict:
    """
    args: { "to": str (optional), "content": str (required) }
    """
    to = (args or {}).get("to") or "unknown"
    content = (args or {}).get("content") or ""
    if not content.strip():
        return {"ok": False, "tool": "send_message", "result": "Message content is empty."}

    with SessionLocal() as db:
        msg = Message(receiver=to, content=content)
        db.add(msg)
        db.commit()
        db.refresh(msg)

    return {
        "ok": True,
        "tool": "send_message",
        "result": f"Message sent to {to}.",
        "data": {"id": msg.id, "receiver": msg.receiver, "content": msg.content, "created_at": str(msg.created_at)}
    }

def show_data_tool(args: dict) -> dict:
    """
    args: { "limit": int (optional) }
    Returns the latest messages.
    """
    try:
        limit = int((args or {}).get("limit", 10))
    except Exception:
        limit = 10

    with SessionLocal() as db:
        rows = db.execute(select(Message).order_by(desc(Message.created_at)).limit(limit)).scalars().all()
        payload = [
            {"id": r.id, "receiver": r.receiver, "content": r.content, "created_at": str(r.created_at)}
            for r in rows
        ]
    return {"ok": True, "tool": "show_data", "result": f"Showing last {len(payload)} rows.", "data": payload}
