from typing import List,Union
from base.models.model import db, DishMenu, OrderDetails
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, APIRouter, Response, status, Cookie,Depends,Query
from pony.orm import *
from base.schema.menuschema import DishOrderavailability
from base.schema.order_details_schema import SaveOrderDetails
from fastapi.encoders import jsonable_encoder
from uuid import UUID
import json

api = APIRouter(tags=['websocket'])

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)


manager = ConnectionManager()

def fetch_order_details():
    order_details_from_db = OrderDetails.select()
    order_details = [SaveOrderDetails.from_orm(d) for d in order_details_from_db]
    return order_details


@api.websocket("/avail/")
async def websocket_endpoint(websocket: WebSocket, response: Response):
    await manager.connect(websocket)
    try:
        while True:
            id= await websocket.receive_text()
            data = await websocket.receive_text()
            listid=(id.split(","))
            listdata=(data.split(","))
            list_message = []
            with db_session:
                for i,o in zip(listid,listdata):
                    numorders=int(o)
                    update = None
                    avail=DishMenu.select(lambda d: d.dish_availability)
                    filtered=avail.filter(lambda dm: dm.id == UUID(i))
                    result=[DishOrderavailability.from_orm(e) for e in filtered]
                    finalavail=result[0].dish_availability
                    order_details = fetch_order_details()              
                    for d in order_details:
                        id = d.id
                        update_order_details = OrderDetails[id]
                        if d.dish_menu_id.id == UUID(i):
                            update = d.total_order_quantity + numorders
                            if finalavail < update:
                                response.status_code = status.HTTP_400_BAD_REQUEST
                                return {'message': 'The dish is currently unavailable'}
                            update_order_details.set(
                                total_order_quantity = update,
                                )
                            commit()
                    message = {
                        'action': 'update_order_details',
                        'dish_menu_id': i,
                        'total_order_quantity': str(update)
                        }
                    list_message.append(message)
                await manager.broadcast(json.dumps(list_message))
                    # update=finalavail-numorders
                    # updated_dish_menu = DishMenu[i]
                    # updated_dish_menu.set(dish_availability=update)

    except WebSocketDisconnect:
        manager.disconnect(websocket)