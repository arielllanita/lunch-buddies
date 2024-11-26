from datetime import date
from unittest import result
from uuid import UUID
from fastapi import FastAPI, Response, status, APIRouter
from fastapi.responses import HTMLResponse
from pony.orm import *
from base.models.model import db, DishMenu, DishPrice, Menu, OrderDetails, OrderedDish
from base.schema.menuschema import (
    DishAvailability,
    DishPriceOnly,
    DisplayDishMenus,
    DishMenuDetails,
    SaveDishMenu,
    DishMenus,
    DishAvailabilityOnly
)
from base.schema.dishprice_schema import DishPriceDetails
from base.schema.orderschema import OrderedDishDetails


api = APIRouter(tags=['dish_menu'])


@api.post('/', status_code=status.HTTP_201_CREATED)
async def create_dish_menu(dish_menu: DishMenus, response: Response):
    try:
        with db_session:
            result = []

            for i in dish_menu.items:
                new_dish = DishMenu(dish_price_id=i.dish_price_id, 
                                    dish_availability=i.dish_availability, 
                                    menu_id=dish_menu.menu_id)
                commit()   # save to db
        
                result.append(SaveDishMenu.from_orm(new_dish))
            for data in result:
                    # dish_menu_from_db = DishMenu.select()
                    # dish_menu = [DishMenuDetails.from_orm(d) for d in dish_menu_from_db if d.id == data.id]
                    dish_menu = DishMenu[data.id]
                    
                    order_details = OrderDetails(
                        dish_menu_id= dish_menu.id,
                        date= dish_menu.menu_id.date,
                        dish_name= dish_menu.dish_price_id.dish_id.dish_name,
                        total_order_quantity= 0,
                        total_price= 0
                    )
        return result
    except TransactionIntegrityError as e:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": f"DishMenu already exist"}


@api.get('/', status_code=status.HTTP_200_OK)
async def get_all_dish_menu():
    with db_session:
        dish_menu = DishMenu.select()
        result = [DishMenuDetails.from_orm(i) for i in dish_menu]
    return result


@api.get('/{date}', status_code=status.HTTP_200_OK)
async def get_all_dish_menu_set_for_the_day(date: date, response: Response):
    try:
        with db_session:
            dish_menu_from_db = DishMenu.select()

            result = [DishMenuDetails.from_orm(data) for data in dish_menu_from_db if data.menu_id.date == date]

        return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Menu {date} not found"}


@api.get('/dish_price_id/{date}', status_code=status.HTTP_200_OK)
async def get_all_dish_menu_set_for_the_day(date: date, response: Response):
    try:
        with db_session:
            dish_menu_from_db = DishMenu.select()

            result = [DishMenuDetails.from_orm(data) for data in dish_menu_from_db if data.menu_id.date == date]
        return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Menu {date} not found"}


@api.get('/search/{date}/', status_code=status.HTTP_200_OK)
async def get_dish_menu_by_date(date: date, response: Response):
    try:
        with db_session:
            dish_menu_from_db = DishMenu.select()
            
            result = [DishMenuDetails.from_orm(data) for data in dish_menu_from_db if data.menu_id.date == date]

        return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Menu {date} not found"}


@api.get('/{date}/side_dish', status_code=status.HTTP_200_OK)
async def get_all_dish_menus_by_date_side_dish(date: date):
    side_dish_arry = []
    with db_session:
        dish_menu_from_db = DishMenu.select()
        
        result = [DishMenuDetails.from_orm(data) for data in dish_menu_from_db if data.menu_id.date == date and data.dish_price_id.dish_id.dish_type == 'Side Dish']
        ordered_dish_from_db = OrderedDish.select(lambda d: d.order_id.order_date.date() == date)
        ordered_dish = [OrderedDishDetails.from_orm(data) for data in ordered_dish_from_db]
        side_menu = result.copy()
        for data in side_menu:
            convert_data = data.dict() #convert object
            total_orders = 0
            for d in ordered_dish:
                if convert_data['id'] == d.dish_menu_id.id:
                    total_orders += d.quantity
            convert_data.update({"total_orders": total_orders})
            side_dish_arry.append(convert_data)  
    return side_dish_arry


@api.get('/{date}/main_dish', status_code=status.HTTP_200_OK)
async def get_all_dish_menus_by_date_main_dish(date: date):
    main_dish_arry = []
    with db_session:
        dish_menu_from_db = DishMenu.select()

        result = [DishMenuDetails.from_orm(data) for data in dish_menu_from_db if data.menu_id.date == date and data.dish_price_id.dish_id.dish_type == 'Main Dish']
        ordered_dish_from_db = OrderedDish.select(lambda d: d.order_id.order_date.date() == date)
        ordered_dish = [OrderedDishDetails.from_orm(data) for data in ordered_dish_from_db]
        main_menu = result.copy()
        for data in main_menu:
            convert_data = data.dict() #convert object
            total_orders = 0
            for d in ordered_dish:
                if convert_data['id'] == d.dish_menu_id.id:
                    total_orders += d.quantity 
            convert_data.update({"total_orders": total_orders})
            main_dish_arry.append(convert_data)
    return main_dish_arry


@api.get('/{date}/extra', status_code=status.HTTP_200_OK)
async def get_all_dish_menus_by_date_extra(date: date):
    extra_dish_arry = []
    with db_session:
        dish_menu_from_db = DishMenu.select()
        
        result = [DishMenuDetails.from_orm(data) for data in dish_menu_from_db if data.menu_id.date == date and data.dish_price_id.dish_id.dish_type == 'Extra']
        ordered_dish_from_db = OrderedDish.select(lambda d: d.order_id.order_date.date() == date)
        ordered_dish = [OrderedDishDetails.from_orm(data) for data in ordered_dish_from_db]
        extra_menu = result.copy()
        for data in extra_menu:
            convert_data = data.dict() #convert object
            total_orders = 0
            for d in ordered_dish:
                if convert_data['id'] == d.dish_menu_id.id:
                    total_orders += d.quantity 
            convert_data.update({"total_orders": total_orders})
            extra_dish_arry.append(convert_data)
    return extra_dish_arry


@api.get('/supplier/{id}/', status_code=status.HTTP_200_OK)
async def get_all_dish_supplier(id: str, response: Response):
    try:
        with db_session:
            uid = UUID(id)
            supplier_menu = DishPrice.select()
            menu = []
            for i in supplier_menu:
                if i.dish_id.supplier.id == uid: 
                    menu.append(i)
            result = [DishPriceDetails.from_orm(i) for i in menu]
        return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Dish {id} not found"}


@api.get('/set/supplier/{id}/{date}', status_code=status.HTTP_200_OK)
async def get_all_set_dish_supplier(id: str, date: date,  response: Response):
    try:
        with db_session:
            uid = UUID(id)
            suppliers_menu_from_db = DishPrice.select()
            suppliers_menu = [DishPriceDetails.from_orm(data) for data in suppliers_menu_from_db if data.dish_id.supplier.id == uid]
            
        return suppliers_menu
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Dish {id} not found"}


@api.get('/main_dish/',status_code=status.HTTP_200_OK)
async def get_main_dish_menus():
    with db_session:
        main_dish_menu_from_db = DishMenu.select()
        result = [DishMenuDetails.from_orm(data) for data in main_dish_menu_from_db if data.dish_price_id.dish_id.dish_type == "Main Dish"]
    return result


@api.get('/side_dish/', status_code=status.HTTP_200_OK)
async def get_side_dish_menus():
    with db_session:
        side_dish_menu_from_db = DishMenu.select()
        result = [DishMenuDetails.from_orm(data) for data in side_dish_menu_from_db if data.dish_price_id.dish_id.dish_type == "Side Dish"]
    return result


@api.get('/{id}/', status_code=status.HTTP_200_OK)
async def get_dish_menu(id: str, response: Response):
    try:
        with db_session:
            dish_menu = DishMenu[str(id)]
            result = DishMenuDetails.from_orm(dish_menu)
        return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"DishMenu {id} not found"}
    

@api.get('/{id}/{date}/search/', status_code=status.HTTP_200_OK)
async def get_dish_menu_ids(id: str, date: date):
    with db_session:
        
        
        uid = UUID(id)
        dish_menu_from_db = DishMenu.select()
        result = [DishMenuDetails.from_orm(data) for data in dish_menu_from_db if data.dish_price_id.id == uid and data.menu_id.date == date]
    return result


@api.put("/{id}", status_code=status.HTTP_200_OK)
async def update_menu(id: str, dish_menu: DisplayDishMenus, response: Response):
    try:
        with db_session:
            updated_dish_menu = DishMenu[id]
            updated_dish_menu.set(dish_availability=dish_menu.dish_availability,
                                  dish_price_id=dish_menu.dish_price_id, menu_id=dish_menu.menu_id)
            commit()

        result = SaveDishMenu.from_orm(updated_dish_menu)
        return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"DishMenu {id} not found"}


@api.put("/{id}/update/", status_code=status.HTTP_200_OK)
async def update_dish_menu_for_the_day(id: str, dish_menu: DishAvailabilityOnly, response: Response):
    try:
        with db_session:
            updated_dish_menu = DishMenu[id]
            updated_dish_menu.set(dish_availability=dish_menu.dish_availability)
            commit()

        result = SaveDishMenu.from_orm(updated_dish_menu)
        return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"DishMenu {id} not found"}
    

@api.delete('/{id}/', status_code=status.HTTP_204_NO_CONTENT)
async def remove_dish_menu(id: str, response: Response):
    try:
        with db_session:
            dish_menu = DishMenu[id]
            dish_menu.delete()

        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"DishMenu {id} not found"}
