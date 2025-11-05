"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { format } from "date-fns/format";
import { FileText, Home, Sandwich, ShoppingCart, User, Users, Group } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  {
    title: "Dashboard",
    url: "/admin/dashboard",
    icon: Home,
  },
  {
    title: "Add Supplier",
    url: "/admin/add-supplier",
    icon: User,
  },
  {
    title: "Add Dish",
    url: "/admin/add-dish",
    icon: Sandwich,
  },
  {
    title: "Order Summary",
    url: `/admin/order-summary/${format(new Date(), "yyyy-MM-dd")}`,
    icon: ShoppingCart,
  },
  {
    title: "Weekly Report",
    url: "/admin/weekly-report",
    icon: FileText,
  },
  {
    title: "User Management",
    url: "/admin/user-management",
    icon: Users,
  },
  {
    title: "Group Management",
    url: "/admin/group-management",
    icon: Group,
  },
  // {
  //   title: "Archive",
  //   url: "/admin/archive",
  //   icon: Archive,
  // },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  const isOrderSummaryPage = (url: string) => {
    const regex = /^\/admin\/order-summary\/\d{4}-\d{2}-\d{2}$/;
    return regex.test(url) && regex.test(pathname);
  };

  return (
    <Sidebar>
      <SidebarHeader className="justify-center bg-black h-16 p-0 pl-6">
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href={"/homepage"}>
              <Image
                src={"/images/logo-lunch-buddies.png"}
                width={192}
                height={36}
                priority
                className="w-[192px] h-[36px]"
                alt="Logo"
              />
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                isActive={item.url === pathname || isOrderSummaryPage(item.url)}
              >
                <Link href={item.url} className="text-white rounded-none p-7">
                  <item.icon />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}
