"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ChevronDown,
  ChevronUp,
  Home,
  KeyRound,
  LogOut,
  ShoppingCart,
  UserCog,
} from "lucide-react";
import { Session } from "next-auth";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext, useState } from "react";
import MyOrders from "./my_orders";
import ChangePassword from "@/components/change_password";
import { HomepageContext } from "../homepage/_context/homepage.context";
import Image from "next/image";

export default function ProfileDropDown({ profile: { user } }: { profile: Session }) {
  const pathname = usePathname();
  const { state, dispatch } = useContext(HomepageContext);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isChangePasswordDialogOpen, setisChangePasswordDialogOpen] = useState(false);

  const isAdmin = user.role === "ADMIN";
  const isInAdminRoutes = pathname.startsWith("/admin");
  const isShowAdminMenu = isAdmin && !isInAdminRoutes;

  const myOrdersHandler = () => {
    setIsDropdownOpen(false);
    dispatch({ type: "SET_OPEN_DIALOGS", payload: { order: true, cart: false } });
  };
  const changePasswordHandler = () => {
    setIsDropdownOpen(false);
    setisChangePasswordDialogOpen(true);
    dispatch({ type: "SET_OPEN_DIALOGS", payload: { order: false, cart: false } });
  };
  const signOutHandler = () => signOut({ callbackUrl: "/" });

  return (
    <>
      <DropdownMenu open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
        <DropdownMenuTrigger asChild className="border-none">
          <div className="text-white flex cursor-pointer">
            <span>
              {user.last_name}, {user.first_name}
            </span>
            {isDropdownOpen ? (
              <ChevronUp className="text-primary" />
            ) : (
              <ChevronDown className="text-primary" />
            )}
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent>
          {isShowAdminMenu && (
            <DropdownMenuItem asChild>
              <Link href={"/admin/dashboard"} className="text-black cursor-pointer">
                <UserCog />
                <span>Admin</span>
              </Link>
            </DropdownMenuItem>
          )}

          {isInAdminRoutes ? (
            <DropdownMenuItem asChild>
              <Link href={"/homepage"} className="text-black cursor-pointer">
                <Home />
                <span>Homepage</span>
              </Link>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={myOrdersHandler} className="cursor-pointer">
              <Image
                src={"/images/purchase-order.png"}
                height={17}
                width={17}
                alt="Purchased orders"
              />
              <span>My Orders</span>
            </DropdownMenuItem>
          )}

          <DropdownMenuItem onSelect={changePasswordHandler} className="cursor-pointer">
            <KeyRound />
            <span>Change Password</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={signOutHandler} className="cursor-pointer">
            <LogOut />
            <span>Logout</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <MyOrders
        isDialogOpen={state.dialogs.order ?? false}
        setDialogState={(isOpen) =>
          dispatch({ type: "SET_OPEN_DIALOGS", payload: { order: isOpen } })
        }
      />
      <ChangePassword
        isDialogOpen={isChangePasswordDialogOpen}
        setDialogState={setisChangePasswordDialogOpen}
      />
    </>
  );
}
