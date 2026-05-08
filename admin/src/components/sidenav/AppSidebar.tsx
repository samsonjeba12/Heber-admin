import { Settings } from "lucide-react";
import { Sidebar, SidebarContent, SidebarMenuButton } from "../ui/sidebar";

import { Link } from "react-router";

import NavSection from "./NavSection";
import FooterSection from "./FooterSection";
import HeaderSection from "./HeaderSection";


const AppSidebar = ({ ...props }: React.ComponentProps<typeof Sidebar>) => {
  return (
    <Sidebar {...props}>
      <HeaderSection />
      <SidebarContent className="overflow-x-hidden custom-scrollbar">
        <div>
          <Link to="/">
            <SidebarMenuButton className="w-full ml-8 shadow-2xl bg-primary hover:bg-primary text-secondary hover:text-secondary cursor-pointer">
              <Settings className="size-4" />
              <span>Dashboard</span>
            </SidebarMenuButton>
          </Link>
        </div>
        <NavSection />
      </SidebarContent>
      <FooterSection />
    </Sidebar>
  );
};

export default AppSidebar;
