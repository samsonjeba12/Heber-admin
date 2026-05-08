import {
  ChevronsUpDown,
  Handshake,
  LogIn,
  LogOut,
  Settings,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
  SidebarFooter,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "../ui/sidebar";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAppDispatch, useAppSelector } from "@/lib/hooks"; 
import type { RootState } from "@/lib/store";
import { logout } from "@/features/auth/loginSlice";

const FooterSection = () => {
  const { isMobile } = useSidebar();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  
  // Get auth state from Redux
  const { user, isAuthenticated } = useAppSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/login');
  };

  // If not authenticated, show login button
  if (!isAuthenticated || !user) {
    return (
      <SidebarFooter>
        <SidebarMenu>
          <Link to="/login">
            <SidebarMenuItem>
              <SidebarMenuButton className="flex justify-center items-center cursor-pointer">
                <h4>Login</h4>
                <LogIn className="ml-2 h-4 w-4" />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </Link>
        </SidebarMenu>
      </SidebarFooter>
    );
  }

  // User is authenticated, show user dropdown
  return (
    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarImage
                    src={user.photo}
                    alt={user.staffname}
                  />
                  <AvatarFallback className="rounded-lg">
                    {user.staffname.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-medium">{user.staffname}</span>
                  <span className="truncate text-xs capitalize">{user.role}</span>
                </div>
                <ChevronsUpDown className="ml-auto size-4" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
              side={isMobile ? "bottom" : "right"}
              align="end"
              sideOffset={4}
            >
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage src={user.photo} alt={user.staffname} />
                    <AvatarFallback className="rounded-lg">
                      {user.staffname.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">{user.staffname}</span>
                    <span className="truncate text-xs">{user.email}</span>
                    <span className="truncate text-xs capitalize text-gray-500">
                      {user.role} • {user.department}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />

              <DropdownMenuGroup>
                <Link
                  to="#"
                  onClick={() => toast.info("Help desk is under development!")}
                >
                  <DropdownMenuItem>
                    <Handshake className="mr-2 h-4 w-4" />
                    Help Desk
                  </DropdownMenuItem>
                </Link>

                <Link
                  to="#"
                  onClick={() => toast.info("Settings is under development!")}
                >
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                </Link>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                <LogOut className="mr-2 h-4 w-4" />
                Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
  );
};

export default FooterSection;