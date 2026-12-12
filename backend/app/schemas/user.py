from pydantic import BaseModel


class UserSimpleResponse(BaseModel):
    id: int
    username: str
    name: str
    role: str
    is_assigned: bool = False

    class Config:
        from_attributes = True
