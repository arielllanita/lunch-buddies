from fastapi import APIRouter
from fastapi import FastAPI, Response, status, APIRouter, HTTPException
from base.schema.orderschema import (
    OrderedDishes,
    OrderedDishSchema,
    SaveOrderedDish,
    OrderedDishDetails,
    OrderDetails
)
from base.models.model import OrderedDish, Order, DishMenu, OrderDetails as OrderDetailsModel
from base.schema.menuschema import DishMenuDetails
from base.schema.order_details_schema import SaveOrderDetails
from pony.orm import *
from uuid import UUID
from datetime import date
from datetime import datetime as current_date
import json

import os
from dotenv import load_dotenv
load_dotenv('.env')

api = APIRouter(tags=['ordered_dish'])


@api.post('/', status_code=status.HTTP_201_CREATED)
async def create_multiple_order(ordered_dish: OrderedDishes, response:Response):
    with db_session:
        result = []
        for data in ordered_dish.items:
            total_orders = 0
            updated_dish_menu = DishMenu[UUID(data.dish_menu_id)]
            ordered_dish_from_db = OrderedDish.select(lambda d: d.dish_menu_id.id == UUID(data.dish_menu_id))
            ordered = [OrderedDishDetails.from_orm(d) for d in ordered_dish_from_db]
            for d in ordered:
                total_orders += d.quantity
            if updated_dish_menu.dish_availability - total_orders >= data.quantity:
                new_order = OrderedDish(order_id= ordered_dish.order_id, dish_menu_id= data.dish_menu_id, quantity= data.quantity, remarks= data.remarks, order_price= data.order_price)
                result.append(str(new_order.id))
            else:
                order = Order[ordered_dish.order_id]
                order.delete()
                response.status_code = status.HTTP_400_BAD_REQUEST
                return {'message': 'The dish is currently unavailable'}
        for id in result:   
            update_order = OrderedDish[id]
            ordered_dish_from_db = OrderedDish.select()
            ordered_dish_filtered_by_id = [OrderedDishSchema.from_orm(data) for data in ordered_dish_from_db if data.id == UUID(id)]
            
            for data in ordered_dish_filtered_by_id:
                update_order.set(employee_name= data.order_id.user_id.first_name + " " + data.order_id.user_id.last_name,
                                 dish_name= data.dish_menu_id.dish_price_id.dish_id.dish_name,
                                 dish_type = data.dish_menu_id.dish_price_id.dish_id.dish_type,
                                 )
                # updated_dish_menu = DishMenu[data.dish_menu_id.id]
                # if updated_dish_menu.dish_availability >= data.quantity:
                #     updated_dish_menu.set(dish_availability=data.dish_menu_id.dish_availability - data.quantity)
                # else:
                #     response.status_code = status.HTTP_400_BAD_REQUEST
                #     return {'message': 'The dish is currently unavailable'}
                
                
                
        res = SaveOrderedDish.from_orm(update_order)

    return res

@api.get('/{date}', status_code=status.HTTP_200_OK)
async def get_all_user_orders_by_date(date: date):
    with db_session:  
        ordered_dish_from_db = OrderedDish.select()
        result = [OrderedDishDetails.from_orm(data) for data in ordered_dish_from_db if convertToDate(data.order_id.order_date.strftime("%Y-%m-%d")) == date]

        if (len(result) > 0):
            return result
        else:
            return []


@api.get('/{date}/total_by_dish_type', status_code=status.HTTP_200_OK)
async def count_user_orders_by_date(date: date, response: Response):
    with db_session:
        side_res = []
        main_res = []
        extra_res = []

        main_from_db = OrderedDish.select()
        main = [OrderedDishDetails.from_orm(data) for data in main_from_db if data.dish_type == 'Main Dish' and convertToDate(data.order_id.order_date.strftime("%Y-%m-%d")) == date]
        side_from_db = OrderedDish.select()
        side = [OrderedDishDetails.from_orm(data) for data in side_from_db if data.dish_type == 'Side Dish' and convertToDate(data.order_id.order_date.strftime("%Y-%m-%d")) == date]
        extra_from_db = OrderedDish.select()
        extra = [OrderedDishDetails.from_orm(data) for data in extra_from_db if data.dish_type == 'Extra' and convertToDate(data.order_id.order_date.strftime("%Y-%m-%d")) == date]

        main_res.append(len(main))
        side_res.append(len(side))
        extra_res.append(len(extra))

    return [{"main_dish": main_res[0], "side_dish": side_res[0], "extra": extra_res[0]}]


@api.get('/{date}/total_quantity_by_dish_type', status_code=status.HTTP_200_OK)
async def count_quantity_of_dish_orders_by_date(date: date, response: Response):
    try:
        with db_session:
            sup = []
            total_users = []

            ordered_dish_from_db = OrderedDish.select()
            order_from_db = Order.select()
            
            select_date = [OrderedDishDetails.from_orm(data) for data in ordered_dish_from_db if convertToDate(data.order_id.order_date.strftime("%Y-%m-%d")) == date]
            ordered_dish_filtered_by_supplier = filter(lambda d: d.dish_menu_id.dish_price_id.dish_id.supplier.supplier_name, select_date)
            supplier = [OrderedDishDetails.from_orm(data) for data in ordered_dish_filtered_by_supplier]
            #user that order
            user_orders = [OrderDetails.from_orm(data) for data in order_from_db if data.user_id and convertToDate(data.order_date.strftime("%Y-%m-%d")) == date]

            total_users.append(len(user_orders))

            for s in supplier:
                if convertToDate(s.order_id.order_date.strftime("%Y-%m-%d")) == date:
                    sup.append(s.dish_menu_id.dish_price_id.dish_id.supplier.supplier_name)

            main_qty = 0
            side_qty = 0
            extra_qty = 0

            for d in select_date:
                if d.dish_type == "Main Dish":
                    main_qty += d.quantity
                if d.dish_type == "Side Dish":
                    side_qty += d.quantity
                if d.dish_type == "Extra":
                    extra_qty += d.quantity

        return [{"main_dish": main_qty, "side_dish": side_qty, "extra": extra_qty, "supplier_name": sup[0], "total_user_orders": total_users[0]}]


    except IndexError:
        return [{"main_dish": 0, "side_dish": 0, "extra": 0, "supplier_name": 0, "total_user_orders": 0}]


@api.get('/{date}/summary_free', status_code=status.HTTP_200_OK)
async def summary_report_for_free_orders(date: date):
    try:
        with db_session:
            main = []
            side = []
            extra = []
            total_number_of_employees = []

            order_from_db = Order.select()
            ordered_dish_from_db = OrderedDish.select()

            ordered_dish_by_date = [OrderedDishDetails.from_orm(data) for data in ordered_dish_from_db if convertToDate(data.order_id.order_date.strftime("%Y-%m-%d")) == date]
            count_number_of_employees = [OrderDetails.from_orm(data) for data in order_from_db if data.user_id and convertToDate(data.order_date.strftime("%Y-%m-%d")) == date]
            total_number_of_employees.append(len(count_number_of_employees))
            

            for d in ordered_dish_by_date:
                amount = 0
                total_price = 0
                amount = total_number_of_employees[0] * total_price
                main_free = d.dish_menu_id.dish_price_id.dish_id.supplier.main_dish_free
                side_free = d.dish_menu_id.dish_price_id.dish_id.supplier.side_dish_free
                dish_type = d.dish_menu_id.dish_price_id.dish_id.dish_type
                price = d.dish_menu_id.dish_price_id.price
                supplier = d.dish_menu_id.dish_price_id.dish_id.supplier.supplier_name
                
                
                if main_free == True and side_free == True:
                    if dish_type == "Main Dish":
                        main.append(price)
                    if d.dish_menu_id.dish_price_id.dish_id.dish_name == "Rice":
                        extra.append(price)
                elif main_free == True and side_free == False:
                    if dish_type == "Main Dish":
                        main.append(price)
                        amount = total_number_of_employees[0] * main[0]
                        return [{"date": date, "number_of_employees": total_number_of_employees[0], "price": main[0], "amount": amount, "supplier":supplier}]
                elif main_free == False and side_free == True:
                    if dish_type == 'Side Dish':
                        side.append(price)
                        amount = total_number_of_employees[0] * side[0]
                        return [{"date": date, "number_of_employees": total_number_of_employees[0], "price": side[0], "amount": amount, "supplier":supplier}]
                else:
                    if dish_type == 'Main Dish':
                        main.append(price)
                    if dish_type == 'Side Dish':
                        side.append(price)
                    if d.dish_menu_id.dish_price_id.dish_id.dish_name == 'Rice':
                        extra.append(price)

            amount = 0
            if len(side) == 0:
                side = 0
                total_price = main[0] + side
            else:
                total_price = main[0] + side[0]       
            amount = total_number_of_employees[0] * total_price
            
        return [{"date": date, "number_of_employees": total_number_of_employees[0], "price": total_price, "amount": amount, "supplier":supplier}]

    except IndexError:
        return []


@api.get('/', status_code=status.HTTP_200_OK)
async def get_all_order():
    with db_session:
        ordered_dish = OrderedDish.select()
        result = [OrderedDishDetails.from_orm(i) for i in ordered_dish]

    return result


@api.get('/', status_code=status.HTTP_200_OK)
async def get_all_ordered_dish():
    with db_session:
        ordered_dish = OrderedDish.select()
        q = ordered_dish.filter(lambda o: o.dish_menu_id.dish_id.dish_name)
        result = [OrderedDishDetails.from_orm(i) for i in ordered_dish]

    return result


@api.get('/{id}/', status_code=status.HTTP_200_OK)
async def get_order(id: str, response: Response):
    try:
        with db_session:
            ordered_dish = OrderedDish[str(id)]
            result = OrderedDishDetails.from_orm(ordered_dish)

            return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Order{id} not found"}

@api.get('/{id}/{date}/user_order/', status_code=status.HTTP_200_OK)
async def get_user_order_by_date(id: str, date: date, response: Response):
    try:
        with db_session:
            uid = UUID(id)
            ordered_dish_from_db = OrderedDish.select()

            res = [OrderedDishDetails.from_orm(data) for data in ordered_dish_from_db if data.order_id.user_id.id == uid and convertToDate(data.order_id.order_date.strftime("%Y-%m-%d")) == date]
            
        return res
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Order{id} not found"}


@api.put("/{id}", status_code=status.HTTP_200_OK)
async def update_order(id: str, ordered_dish: OrderedDishes, response: Response):
    try:
        with db_session:
            updated_order = OrderedDish[id]
            updated_order.set(order_id=ordered_dish.order_id, dish_menu_id=ordered_dish.dish_menu_id, quantity=ordered_dish.quantity,
                              remarks=ordered_dish.remarks, order_price=ordered_dish.order_price)
            commit()

        result = SaveOrderedDish.from_orm(updated_order)
        return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Order{id} not found"}


@api.delete('/{id}/', status_code=status.HTTP_204_NO_CONTENT)
async def remove_order(id: str, response: Response):
    try:
        with db_session:
            current_date_time = current_date.now()
            current_time = current_date_time.strftime("%H:%M:%S")
            end_time = os.getenv('END_ORDER_TIME', '10:00:00')
            ordered_dish_from_db = OrderedDish.select()
            ordered_dish = [OrderedDishDetails.from_orm(data) for data in ordered_dish_from_db if data.order_id.id == UUID(id)]
            order_details_from_db = OrderDetailsModel.select()
            order_details = [SaveOrderDetails.from_orm(data) for data in order_details_from_db]
            
            if current_time <= end_time:
                for data in ordered_dish:
                    # dish_menu_id = UUID(data.dish_menu_id.id)
                    numorders = data.quantity
                    for d in order_details:
                        order_details_id = d.id
                        update_order_details = OrderDetailsModel[order_details_id]
                        if data.dish_menu_id.id == d.dish_menu_id.id:
                            update_quantity = d.total_order_quantity - numorders
                            update_order_details.set(
                                total_order_quantity = update_quantity
                            )
                            commit()
                order = Order[id]
                order.delete()

            if current_time > end_time:
                response.status_code = status.HTTP_400_BAD_REQUEST
                return {'message': "Time is already up to delete order"}
            
        # return Response(status_code=status.HTTP_204_NO_CONTENT)
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Ordere{id} not found"}
    
def convertToDate(date_time):
    format = '%Y-%m-%d'
    datetime_str = current_date.strptime(date_time, format).date()
    return datetime_str
