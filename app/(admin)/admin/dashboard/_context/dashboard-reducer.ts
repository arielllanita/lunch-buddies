import type { Supplier, Dish } from "@prisma/client";
import { uniqBy } from "lodash";

export type PantryType = Dish & { dish_availability: number };

export type IDashboardAction =
  | { type: "ADD_DISH"; payload: Dish[] }
  | { type: "CLEAR_DISH" }
  | { type: "ADD_TO_PANTRY"; payload: PantryType | PantryType[] }
  | { type: "EDIT_PANTRY"; payload: PantryType }
  | { type: "REMOVE_FROM_PANTRY"; payload: string }
  | { type: "CLEAR_PANTRY" }
  | { type: "IS_PANTRY_CLOSE"; payload: boolean }
  | { type: "IS_PANTRY_UPDATING"; payload: boolean }
  | { type: "ADD_SUPPLIER"; payload: Supplier[] }
  | { type: "ADD_GROUP"; payload: { id: string; name: string }[] }
  | { type: "TRIGGER_FETCH" };

export type IDashboardState = {
  dishes: Dish[];
  suppliers: Supplier[];
  pantry: PantryType[];
  isPantryAlreadyAdded: boolean;
  isPantryUpdating: boolean;
  triggerFetch: number;
  groups: { id: string; name: string }[];
};

export const initState: IDashboardState = {
  dishes: [],
  suppliers: [],
  pantry: [],
  isPantryAlreadyAdded: false,
  isPantryUpdating: false,
  triggerFetch: 0,
  groups: [],
};

export function reducer(state: IDashboardState, action: IDashboardAction): IDashboardState {
  switch (action.type) {
    case "ADD_DISH": {
      return { ...state, dishes: action.payload };
    }
    case "CLEAR_DISH": {
      return { ...state, dishes: [] };
    }
    case "ADD_SUPPLIER": {
      const suppliers = uniqBy(state.suppliers.concat(action.payload), "id");
      return { ...state, suppliers };
    }
    case "ADD_TO_PANTRY": {
      const pantry = uniqBy(state.pantry.concat(action.payload), "id");
      // if (state.pantry.every((p) => p.id === action.payload)) {
      //   return { ...state, pantry: state.pantry };
      // }
      return { ...state, pantry };
    }
    case "EDIT_PANTRY": {
      const payload = action.payload;

      const pantry = state.pantry.map((p) => {
        return p.id === payload.id ? payload : p;
      });
      return { ...state, pantry };
    }
    case "REMOVE_FROM_PANTRY": {
      const pantry = state.pantry.filter((p) => p.id !== action.payload);
      return { ...state, pantry };
    }
    case "CLEAR_PANTRY": {
      return { ...state, pantry: [] };
    }
    case "IS_PANTRY_CLOSE": {
      return { ...state, isPantryAlreadyAdded: action.payload };
    }
    case "IS_PANTRY_UPDATING": {
      return { ...state, isPantryUpdating: action.payload };
    }
    case "TRIGGER_FETCH": {
      return { ...state, triggerFetch: state.triggerFetch + 1 };
    }
    case "ADD_GROUP": {
      return { ...state, groups: action.payload };
    }

    default:
      return state;
  }
}
