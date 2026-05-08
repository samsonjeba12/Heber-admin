import { SidebarIcon } from "lucide-react";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { useSidebar } from "../ui/sidebar";
import ThemeSwitcher from "../shared/ThemeSwitcher";

const HeaderMenu = () => {
  const { toggleSidebar } = useSidebar();

  return (
    <header className="bg-background sticky top-0 z-50 flex items-center justify-between border-b w-full px-4">
      <div className="flex h-10 items-center gap-2">
        <Button
          className="h-8 w-8 text-lg"
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
        >
          <SidebarIcon />
        </Button>
        <Separator orientation="vertical" className="mx-2 h-4" />
      </div>
      <div className="flex items-center h-10 pr-2">
        <ThemeSwitcher />
      </div>
    </header>
  );
};

export default HeaderMenu;