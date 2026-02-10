"use client";

import useSockets from "@/hooks/use-sockets";
import React, { createContext, useEffect, useReducer } from "react";
import { type Socket } from "socket.io-client";
import { IHomepageState, IHompageAction, initState, reducer } from "./homepage-reducer";
import { getMenuToday } from "@/actions/menu.actions";
import { getUserOrders } from "@/actions/order.actions";
import { getUserGroup } from "@/actions/user.action";

export type HomepageContextType = {
  state: IHomepageState;
  dispatch: React.Dispatch<IHompageAction>;
  socket: Socket | null;
};

export const HomepageContext = createContext<HomepageContextType>({
  state: initState,
  dispatch: () => {},
  socket: null,
});

export function HomepageProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initState);
  const { socket } = useSockets();

  // Initial fetch
  useEffect(() => {
    (async () => {
      dispatch({ type: "SET_LOADING", payload: true });

      const promises = await Promise.all([getMenuToday(), getUserOrders()]);

      const menus = promises[0];
      const userOrders = promises[1];

      dispatch({ type: "FETCH_MENU_TODAY", payload: menus });
      dispatch({ type: "FETCH_USER_ORDER", payload: userOrders });
      dispatch({ type: "SET_LOADING", payload: false });
    })();
  }, []);

  // Initialize websocket event listeners
  useEffect(() => {
    if (!socket) return;

    socket.on("receive_menu_today", (menus) => {
      if (menus != null) {
        dispatch({ type: "FETCH_MENU_TODAY", payload: menus });
      }
    });

    return () => {
      socket.off("receive_menu_today");
    };
  }, [socket]);

  // Fetch user group
  useEffect(() => {
    (async () => {
      const userGroup = await getUserGroup();
      if (!userGroup) throw new Error("User group not found");
      dispatch({ type: "FETCH_USER_GROUP", payload: userGroup });
    })();
  }, []);

  return (
    <HomepageContext.Provider value={{ state, dispatch, socket }}>
      {children}
    </HomepageContext.Provider>
  );
}
