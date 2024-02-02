from fastapi import Response, status, APIRouter
from base.schema.dishorder_schema import OrderSummarySchema
from base.schema.supplierschema import SupplierSchema
from base.models.model import db, OrderSummary, Supplier
from pony.orm import *
from datetime import date as from_date
from datetime import date as to_date
from datetime import date
from uuid import UUID

api = APIRouter(tags=['order_summary'])


@api.post('/', status_code=status.HTTP_201_CREATED)
async def create_order(order_summary: OrderSummarySchema, response: Response):
    try:
        with db_session:
            new_dish_order = OrderSummary(date=order_summary.date, number_of_employees=order_summary.number_of_employees,
                                          price=order_summary.price, total_amount=order_summary.total_amount, supplier=order_summary.supplier)
            commit()    # save to db

        result = OrderSummarySchema.from_orm(new_dish_order)
        return result
    except TransactionIntegrityError:
        response.status_code = status.HTTP_400_BAD_REQUEST
        return {"message": f"Date already exist"}


@api.get('/grand_total/by_supplier/{id}/{from_date}/{to_date}/', status_code=status.HTTP_200_OK)
async def get_order_summary_total_by_supplier_sort_by_date_range(id: str, from_date: from_date, to_date: to_date):
    try:
        with db_session:
            total_employees = 0
            price = []
            grand_total = 0

            order_summary_from_db = OrderSummary.select()
            supplier_from_db = Supplier.select()

            supplier_name = [SupplierSchema.from_orm(data).supplier_name for data in supplier_from_db if data.id == UUID(id)]        
            order_by = [OrderSummarySchema.from_orm(data) for data in order_summary_from_db if data.supplier == supplier_name[0] and between(data.date, from_date, to_date)]

            for d in order_by:
                total_employees += d.number_of_employees
                price.append(d.price)
                grand_total += d.total_amount
            
        return [{"total_employees": total_employees, "price": price[0], "grand_total": grand_total}]
        
    except IndexError:
        return [{"total_employees": 0, "price": 0, "grand_total": 0}]


@api.get('/supplier/{id}/{from_date}/{to_date}/', status_code=status.HTTP_200_OK)
async def order_summary_total_by_supplier_sort_by_date_range(id: str, from_date: from_date, to_date: to_date):
    with db_session:
        
        total_employees = 0
        price = []
        grand_total = 0
        order_summary_from_db = OrderSummary.select().order_by(lambda o: o.date)
        supplier_from_db = Supplier.select()

        supplier_name = [SupplierSchema.from_orm(data).supplier_name for data in supplier_from_db if data.id == UUID(id)]
        for d in order_summary_from_db:
            if d.supplier == supplier_name[0]:
                order = [OrderSummarySchema.from_orm(data) for data in order_summary_from_db if between(d.date, from_date, to_date) ]
                
                for data in order:
                    total_employees += data.number_of_employees
                    price.append(data.price)
                    grand_total += data.total_amount

                return [{"total_employees": total_employees, "price": price[0], "grand_total": grand_total}]
            else:
                return [{"total_employees": 0, "price": 0, "grand_total": 0}]

@api.get('/', status_code=status.HTTP_200_OK)
async def get_all_dish_order():
    with db_session:
        dishorder = OrderSummary.select()
        result = [OrderSummarySchema.from_orm(i) for i in dishorder]
    return result


@api.get('/search/range/{from_date}/{to_date}/', status_code=status.HTTP_200_OK)
async def get_all_dish_order_by_date_range(from_date: from_date, to_date: to_date):
    with db_session:
        order_summary_from_db = OrderSummary.select()
        order_summary = [OrderSummarySchema.from_orm(data) for data in order_summary_from_db if between(data.date, from_date, to_date)]

        return order_summary


@api.get('/supplier/{id}/{from_date}/{to_date}/', status_code=status.HTTP_200_OK)
async def order_summary_by_supplier_sort_by_date_range(id: str, from_date: from_date, to_date: to_date):
    with db_session:
        order_summary_from_db = OrderSummary.select()
        supplier_from_db = Supplier.select()

        supplier_name = [SupplierSchema.from_orm(data).supplier_name for data in supplier_from_db if data.id == UUID(id)]        
        order_by = [OrderSummarySchema.from_orm(data) for data in order_summary_from_db if data.supplier == supplier_name[0] and between(data.date, from_date, to_date)]

        return order_by


@api.get('/search/by_supplier/{id}/{from_date}/{to_date}/', status_code=status.HTTP_200_OK)
async def get_order_summary_by_supplier_sort_by_date_range(id: str, from_date: from_date, to_date: to_date):
    with db_session:

        order_summary_from_db = OrderSummary.select().order_by(lambda o: o.date)
        supplier_from_db = Supplier.select()

        supplier_name = [SupplierSchema.from_orm(data).supplier_name for data in supplier_from_db if data.id == UUID(id)]        
        order_by = [OrderSummarySchema.from_orm(data) for data in order_summary_from_db if data.supplier == supplier_name[0] and between(data.date, from_date, to_date)]

        return order_by


@api.get('/grand_total/by_supplier/{id}/{from_date}/{to_date}/', status_code=status.HTTP_200_OK)
async def get_order_summary_total_by_supplier_sort_by_date_range(id: str, from_date: from_date, to_date: to_date):
    try:
        with db_session:
            order_summary_from_db = OrderSummary.select()
            supplier_from_db = Supplier.select()

            total_employees = 0
            price = []
            grand_total = 0

            supplier_name = [SupplierSchema.from_orm(data).supplier_name for data in supplier_from_db if data.id == UUID(id)]        
            order_by = [OrderSummarySchema.from_orm(data) for data in order_summary_from_db if data.supplier == supplier_name[0] and between(data.date, from_date, to_date)]

            for d in order_by:
                total_employees += d.number_of_employees
                price.append(d.price)
                grand_total += d.total_amount
                
        return [{"total_employees": total_employees, "price": price[0], "grand_total": grand_total}]
    
    except IndexError:
        return [{"total_employees": 0, "price": 0, "grand_total": 0}]


@api.get('/{date}', status_code=status.HTTP_200_OK)
async def get_all_dish_order(date: date, response: Response):
    try:
        with db_session:
            order_summary_from_db = OrderSummary.select()

            order_summary = [OrderSummarySchema.from_orm(data) for data in order_summary_from_db if data.date == date]

        return order_summary

    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"OrderSummary {date} not found"}


@api.get('/{id}/', status_code=status.HTTP_200_OK)
async def get_order(id: str, response: Response):
    try:
        with db_session:
            order_summary = OrderSummary[str(id)]
            result = OrderSummarySchema.from_orm(order_summary)

            return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"OrderSummary {id} not found"}


@api.put("/{id}/", status_code=status.HTTP_200_OK)
async def update_order(id: str, order_summary: OrderSummarySchema, response: Response):
    try:
        with db_session:
            updated_dish_order = OrderSummary[id]
            updated_dish_order.set(date=order_summary.date, number_of_employees=order_summary.number_of_employees,
                                   price=order_summary.price, total_amount=order_summary.total_amount, supplier=order_summary.supplier)
            commit()

        result = OrderSummarySchema.from_orm(updated_dish_order)
        return result
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"OrderSummary {id} not found"}


@api.delete('/{id}/', status_code=status.HTTP_204_NO_CONTENT)
async def remove_order(id: str, response: Response):
    try:
        with db_session:
            order_summary = OrderSummary[id]
            order_summary.delete()

        return Response(status_code=status.HTTP_204_NO_CONTENT)
    except ObjectNotFound:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"message": f"OrderSummary {id} not found"}
