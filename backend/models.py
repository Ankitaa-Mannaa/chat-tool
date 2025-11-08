from sqlalchemy import Integer, String, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column
from db import Base

class Message(Base):
    __tablename__ = "messages"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    receiver: Mapped[str] = mapped_column(String(120), default="unknown")
    content: Mapped[str] = mapped_column(String(2000))
    created_at: Mapped[str] = mapped_column(DateTime, server_default=func.now())
