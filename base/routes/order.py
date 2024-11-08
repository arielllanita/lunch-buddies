from fastapi import APIRouter
from datetime import date
from fastapi import Response, status, APIRouter
from base.schema.orderschema import (
    OrderSchema,
    OrderDetails,
    SaveOrder,
    OrderSum,
    OrderedDishDetails
)
from base.models.model import Order, OrderedDish
from pony.orm import *
from datetime import date as from_date
from datetime import date as to_date
from datetime import date
from datetime import datetime as current_date
from uuid import UUID
import os
from dotenv import load_dotenv
load_dotenv('.env')

api = APIRouter(tags=['order'])

@api.post('/', status_code=status.HTTP_201_CREATED)
async def create_order_with_empployee_name(order: OrderSchema, response: Response):
    try:
        with db_session:
            current_date_time = current_date.now()
            current_time = current_date_time.strftime('%H:%M:%S')
            start_time = os.getenv('START_ORDER_TIME', '00:00:00')
            end_time = os.getenv('END_ORDER_TIME', '10:00:00')

            if (current_time < start_time):
                response.status_code = status.HTTP_400_BAD_REQUEST
                return {'message': "It's not time to order yet"}
            if (current_time > end_time):
                response.status_code = status.HTTP_400_BAD_REQUEST
                return {'message': "Order time is already Over"}
            if (current_time >= start_time) and (current_time <= end_time):
                new_order = Order(order_date=order.order_date, user_id=order.user_id,
                                employee_name="sample")

                update_order = Order[new_order.id]
                order_from_db = Order.select()
                order_filtered_by_id = [OrderDetails.from_orm(data) for data in order_from_db if data.id == new_order.id]

                for data in order_filtered_by_id:
                    update_order.set(employee_name=data.user_id.first_name)
                    commit()

                res = SaveOrder.from_orm(update_order)
                return res
            
                
    except TransactionIntegrityError:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": "User already exist on that order date"}


@api.get('/search/by_supplier/{id}/{from_date}/{to_date}/', status_code=status.HTTP_200_OK)
async def get_all_user_order_by_supplier_sort_by_date_range(id: str, from_date: from_date, to_date: to_date):
    with db_session:
        uid = UUID(id)

        order_dish_from_db = OrderedDish.select()
        filtered_by_dates = [OrderedDishDetails.from_orm(data) for data in order_dish_from_db if between(convertToDate(data.order_id.order_date.strftime("%Y-%m-%d")), from_date, to_date)]
        filtered_by_supplier_id = filter(lambda data: data.dish_menu_id.dish_price_id.dish_id.supplier.id == uid, filtered_by_dates)
        res = [OrderSum.from_orm(data) for data in filtered_by_supplier_id]

        to_return = []
        ids = []

        for i in range(len(res)):
            ids.append(str(res[i].order_id.id))
            ids = list(set(ids))
        
        for id in ids:
            from_db = OrderedDish.select()
            filtered_by_id = [OrderedDishDetails.from_orm(data) for data in from_db if data.order_id.id == UUID(id)]
            result = [OrderSum.from_orm(data) for data in filtered_by_id][0]
            to_return.append(result)

    return to_return


@api.get('/employees/{date}', status_code=status.HTTP_200_OK)
async def get_all_user_orders_by_date(date: date):
    with db_session:
        orders_from_db = Order.select()
        order_filtered_by_date = [OrderDetails.from_orm(data) for data in orders_from_db if convertToDate(data.order_date.strftime("%Y-%m-%d")) == date]

    return order_filtered_by_date


@api.get('/search/employees/{from_date}/{to_date}/', status_code=status.HTTP_200_OK)
async def get_all_user_order_by_date_range(from_date: from_date, to_date: to_date):
    with db_session:
        order_from_db = Order.select().order_by(lambda o: o.order_date)

        result = [OrderDetails.from_orm(data) for data in order_from_db if between(convertToDate(data.order_date.strftime("%Y-%m-%d")), from_date, to_date )]
    return result


@api.get('/employees/{from_date}/{to_date}/', status_code=status.HTTP_200_OK)
async def get_all_user_order_by_date_arrange(from_date: from_date, to_date: to_date):
    with db_session:
        order_from_db = Order.select().order_by(lambda o: o.order_date)

        result = [OrderDetails.from_orm(data) for data in order_from_db if between(convertToDate(data.order_date.strftime("%Y-%m-%d")), from_date, to_date )]
    return result


@api.get('/search/{date}/', status_code=status.HTTP_200_OK)
async def get_order_by_date(date: date, response: Response):
    with db_session:
        order_from_db = Order.select()
        result = [OrderDetails.from_orm(data) for data in order_from_db if convertToDate(data.order_date.strftime("%Y-%m-%d")) == date]

        return result


@api.get('/', status_code=status.HTTP_200_OK)
async def get_all_order():
    with db_session:
        order = Order.select()
        result = [OrderDetails.from_orm(i) for i in order]

    return result


@api.get('/{id}/', status_code=status.HTTP_200_OK)
async def get_order(id: str, response: Response):
    try:
        with db_session:
            order = Order[str(id)]
            result = OrderDetails.from_orm(order)

            return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Order date {id} not found"}


@api.put("/{id}", status_code=status.HTTP_200_OK)
async def update_order(id: str, order: OrderSchema, response: Response):
    try:
        with db_session:
            updated_order = Order[id]
            updated_order.set(order_date=order.order_date,
                              user_id=order.user_id)
            commit()

        result = SaveOrder.from_orm(updated_order)
        return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Order date {id} not found"}


@api.delete('/{id}/', status_code=status.HTTP_204_NO_CONTENT)
async def remove_order(id: str, response: Response):
    try:
        with db_session:
            order = Order[id]
            order.delete()

        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"Order {id} not found"}

@api.get('/search/by_supplier/extra/{id}/{from_date}/{to_date}/', status_code=status.HTTP_200_OK)
async def get_all_user_order_by_supplier_and_extra_sort_by_date_range(id: str, from_date: from_date, to_date: to_date):
    with db_session:
        uid = UUID(id)
        main_dish = []
        extra_order = []
        side_dish =[]

        order_dish_from_db = OrderedDish.select()
        filtered_by_dates = [OrderedDishDetails.from_orm(data) for data in order_dish_from_db if between(convertToDate(data.order_id.order_date.strftime('%Y-%m-%d')), from_date, to_date)]
        filtered_by_supplier_id = filter(lambda data: data.dish_menu_id.dish_price_id.dish_id.supplier.id == uid, filtered_by_dates)
        res = [OrderedDishDetails.from_orm(data) for data in filtered_by_supplier_id]
        
        for d in res:
            date = convertToDate(d.order_id.order_date.strftime("%Y-%m-%d"))
            employee = d.employee_name
            order = d.dish_name
            quantity = d.quantity
            unit_price = d.order_price
            total = unit_price * quantity
            side_dish_free = d.dish_menu_id.dish_price_id.dish_id.supplier.side_dish_free
            if d.dish_type == 'Main Dish':
                main_dish.append({"date": date, "employee": employee, "order": order, "quantity": quantity, "unit_price": unit_price, "total": total})       
            elif d.dish_type == 'Extra':
                extra_order.append({"date": date, "employee": employee, "order": order, "quantity": quantity, "unit_price": unit_price, "total": total})
            elif d.dish_type == 'Side Dish':
                side_dish.append({"date": date, "employee": employee, "order": order, "quantity": quantity, "unit_price": unit_price, "total": total, "side_dish_free": side_dish_free})
        
        dates_with_duplicates = []
        employees_with_duplicate = []    
        
        for n in range(len(main_dish)):
            dates_with_duplicates.append(main_dish[n]['date'])
            employees_with_duplicate.append(main_dish[n]['employee'])
        
        dates = list(set(dates_with_duplicates))
        employees = list(set(employees_with_duplicate))

        main_dish_extra =[]
        side_dish_extra =[]

        for date in dates:
            for employee in employees:
                main = []
                side = []
                for data in main_dish:
                    if data['date'] == date and employee == data['employee']:
                        if data['quantity'] > 1:
                            main.insert(0, data)
                        else:
                            main.append(data)
                if len(main) > 0:
                    if len(main) > 1 and main[0]['quantity'] > 1:
                        main[0]['quantity'] = main[0]['quantity'] - 1
                        main[0]['total'] = main[0]['total'] - main[0]['unit_price']
                    elif (len(main) > 1 and main[0]['quantity'] == 1) or main[0]['quantity'] == 1:
                        main.pop()
                    elif main[0]['quantity'] > 1:
                        main[0]['quantity'] = main[0]['quantity'] -1
                        main[0]['total'] = main[0]['total'] - main[0]['unit_price']
                main_dish_extra += main
                if len(side_dish) > 0 and side_dish[0]['side_dish_free'] == True:
                    for data in side_dish:
                        if data['date'] == date and employee == data['employee']:
                            if data['quantity'] > 1:
                                side.insert(0, data)
                            else:
                                side.append(data)
                    if len(side) > 0:
                        if len(side) > 1 and side[0]['quantity'] > 1:
                            side[0]['quantity'] = side[0]['quantity'] - 1
                            side[0]['total'] = side[0]['total'] - side[0]['unit_price']
                        elif (len(side) > 1 and side[0]['quantity'] == 1) or side[0]['quantity'] == 1:
                            side.pop()
                        elif side[0]['quantity'] > 1:
                            side[0]['quantity'] = side[0]['quantity'] -1
                            side[0]['total'] = side[0]['total'] - side[0]['unit_price']
                side_dish_extra += side
        if(len(side_dish) > 0):
            to_return = main_dish_extra + side_dish_extra + extra_order
        else:
            to_return = main_dish_extra + side_dish + extra_order

    return to_return

def convertToDate(date_time):
    format = '%Y-%m-%d'
    datetime_str = current_date.strptime(date_time, format).date()
    return datetime_str