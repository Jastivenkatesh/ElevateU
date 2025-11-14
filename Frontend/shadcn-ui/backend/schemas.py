from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime

class FormIn(BaseModel):
    name: str = Field(..., min_length=1)
    email: EmailStr
    course: Optional[str] = None
    message: Optional[str] = None

class FormOut(FormIn):
    id: str
    created_at: datetime
