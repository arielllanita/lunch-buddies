from fastapi import APIRouter, Response, status
from pony.orm import db_session
from uuid import UUID
from base.schema.order_details_schema import OrderDetailsSchema, OrderItems, SaveOrderDetails
from base.schema.menuschema import DishMenuDetails
from base.models.model import DishMenu, OrderDetails
from datetime import date


api = APIRouter(tags=['order_details'])

@api.post('/', status_code=status.HTTP_201_CREATED)
async def create_multiple_order_details(order_details: OrderDetailsSchema, response: Response):
    with db_session:
        result = []
        for data in order_details.items: 
            dish_menu_id = UUID(data.dish_menu_id)
            dish_menu_from_db = DishMenu.select()
            dish_menu = [DishMenuDetails.from_orm(d) for d in dish_menu_from_db if d.id == dish_menu_id]
                      
            # order_details = OrderDetails(
            #     date = current_date
            # )
            # if await dish_menu[0].id == dish_menu_id:
            #     if await dish_menu[0].dish_availability < data.total_order_quantity:
            #         response.status_code = status.HTTP_400_BAD_REQUEST
            #         return {'message': 'the dish is currently unavailble'}
            
            order_details = OrderDetails(
                dish_menu_id= dish_menu[0].id,
                date= data.date,
                dish_name= data.dish_name,
                total_order_quantity= 0,
                total_price= 0
            )
            
            
        order_details_from_db = OrderDetails.select()
        res = [SaveOrderDetails.from_orm(d) for d in order_details_from_db]
    
    return res

@api.get('/', status_code=status.HTTP_200_OK)
async def get_all_order_details():
    with db_session:
        order_details_from_db = OrderDetails.select()
        res = [SaveOrderDetails.from_orm(d) for d in order_details_from_db]
    
    return res

@api.get('/{date}', status_code=status.HTTP_200_OK)
async def get_order_details_by_date(date:date):
    with db_session:
        order_details_from_db = OrderDetails.select()
        res = [SaveOrderDetails.from_orm(d) for d in order_details_from_db if d.date == date]
    
    return res

@api.put('/{id}', status_code= status.HTTP_200_OK)
async def update_order_details(id:str, order_details: OrderItems):
    with db_session:
        order_details= OrderDetails[id]