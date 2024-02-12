from typing import Optional, List
from pydantic import BaseModel
from uuid import UUID
from datetime import date
from base.schema.menuschema import DishMenuDetails

class OrderItems(BaseModel):
    dish_menu_id: str
    date: date
    dish_name: str
    total_order_quantity: int
    total_price: int
    
class OrderDetailsSchema(BaseModel):
    id: Optional[UUID]
    items: List[OrderItems]

class SaveOrderDetails(BaseModel):
    id: Optional[UUID] 
    date: date
    dish_name: str
    total_order_quantity: int
    total_price: int
    dish_menu_id: DishMenuDetails
    
    class Config:
        orm_mode= True