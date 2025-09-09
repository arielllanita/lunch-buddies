import { getMenuToday } from "@/actions/menu.actions";
import { getUserOrders } from "@/actions/order.actions";
import { uniqBy } from "lodash";

type CartType = Pick<MenuToday, "dish" | "quantity" | "id"> & {
  note: string;
  orderQuantity: number;
  discount: number;
};

export type DialogNames = "cart" | "order";

export type MenuToday = Awaited<ReturnType<typeof getMenuToday>>[0];

export type UserOrderType = Awaited<ReturnType<typeof getUserOrders>>;

export type IHompageAction =
  | { type: "ADD_TO_CART" | "EDIT_CART"; payload: CartType }
  | { type: "REMOVE_TO_CART"; payload: string }
  | { type: "CLEAR_CART" }
  | { type: "FETCH_MENU_TODAY"; payload: MenuToday[] }
  | { type: "FETCH_USER_ORDER"; payload: UserOrderType }
  | { type: "SET_OPEN_DIALOGS"; payload: Partial<Record<DialogNames, boolean>> };

export type IHomepageState = {
  cart: CartType[];
  orders: Readonly<UserOrderType>;
  menu: Readonly<MenuToday>[];
  isFreeMainDishInCart: boolean;
  isFreeSideDishInCart: boolean;
  dialogs: Partial<Record<DialogNames, boolean>>;
};

export const initState: IHomepageState = {
  cart: [],
  orders: [],
  menu: [],
  isFreeMainDishInCart: false,
  isFreeSideDishInCart: false,
  dialogs: { cart: false, order: false },
};

export function reducer(state: IHomepageState, action: IHompageAction): IHomepageState {
  switch (action.type) {
    case "ADD_TO_CART": {
      const cart = uniqBy(state.cart.concat(action.payload), "id");

      const isFreeMainDishInCart = cart.some(
        (menu) => menu.dish.type === "MAIN" && menu.dish.supplier.isFreeMainDish,
      );

      const isFreeSideDishInCart = cart.some(
        (menu) => menu.dish.type === "SIDE" && menu.dish.supplier.isFreeSideDish,
      );

      return { ...state, cart, isFreeMainDishInCart, isFreeSideDishInCart };
    }
    case "REMOVE_TO_CART": {
      // Calculate new discount
      const temp = state.cart
        .filter((menu) => menu.id !== action.payload)
        .reduce<{
          isFreeMainDishInCart: boolean;
          isFreeSideDishInCart: boolean;
          cart: CartType[];
        }>(
          (acc, curr) => {
            const isFreeMainDishInCart = acc.cart.some(
              (menu) => menu.dish.type === "MAIN" && menu.dish.supplier.isFreeMainDish,
            );

            const isFreeSideDishInCart = acc.cart.some(
              (menu) => menu.dish.type === "SIDE" && menu.dish.supplier.isFreeSideDish,
            );

            const isFreeMainDishApplicable =
              curr.dish.type === "MAIN" &&
              !isFreeMainDishInCart &&
              curr.dish.supplier.isFreeMainDish;

            const isFreeSideDishApplicable =
              curr.dish.type === "SIDE" &&
              !isFreeSideDishInCart &&
              curr.dish.supplier.isFreeSideDish;

            const discount =
              isFreeMainDishApplicable || isFreeSideDishApplicable ? curr.dish.price : 0;

            const cart = acc["cart"].concat({ ...curr, discount });

            return { cart, isFreeMainDishInCart, isFreeSideDishInCart };
          },
          { isFreeMainDishInCart: false, isFreeSideDishInCart: false, cart: [] },
        );

      const cart = temp.cart;

      const isFreeMainDishInCart = cart.some(
        (menu) => menu.dish.type === "MAIN" && menu.dish.supplier.isFreeMainDish,
      );

      const isFreeSideDishInCart = cart.some(
        (menu) => menu.dish.type === "SIDE" && menu.dish.supplier.isFreeSideDish,
      );

      return { ...state, cart, isFreeMainDishInCart, isFreeSideDishInCart };
    }
    case "EDIT_CART": {
      const { id } = action.payload;
      const cart = state.cart.map((menu) => {
        return menu.id === id ? action.payload : menu;
      });

      return { ...state, cart };
    }
    case "FETCH_MENU_TODAY": {
      return { ...state, menu: action.payload };
    }
    case "CLEAR_CART": {
      return { ...state, cart: [], isFreeMainDishInCart: false, isFreeSideDishInCart: false };
    }
    case "FETCH_USER_ORDER": {
      return { ...state, orders: action.payload };
    }
    case "SET_OPEN_DIALOGS": {
      return { ...state, dialogs: { ...state.dialogs, ...action.payload } };
    }

    default:
      return state;
  }
}
