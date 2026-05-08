import HeaderMenu from "@/components/header/HeaderMenu";
import AppSidebar from "@/components/sidenav/AppSidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Outlet } from "react-router-dom";

export default function AppLayout() {
  return (
    <div className="[--header-height:calc(--spacing(14))]">
      <SidebarProvider className=" flex flex-col">
        <div className="flex flex-1">
          <AppSidebar />
          <SidebarInset>
            <HeaderMenu />
            <div className="flex flex-1 flex-col gap-4 p-4 overflow-x-clip">
              <Outlet />
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  )
}
