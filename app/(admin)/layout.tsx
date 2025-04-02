import { ScrollArea } from "@/components/ui/scroll-area";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AdminSidebar from "./_components/admin_sidebar";
import TopNav from "./_components/top_nav";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <SidebarProvider>
      <AdminSidebar />
      <SidebarInset className="bg-slate-100">
        <header className="sticky top-0 z-50 bg-black text-white flex items-center justify-between min-[768px]:justify-end h-16 shrink-0 gap-2">
          <SidebarTrigger className="flex min-[768px]:hidden ml-3" />
          <TopNav />
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
