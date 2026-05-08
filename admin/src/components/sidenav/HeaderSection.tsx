import { SidebarHeader } from "../ui/sidebar";

const HeaderSection = () => {
  return (
    <SidebarHeader className="select-none">

      <div className="mx-auto w-full flex justify-center items-center">
        <img
          src="http://117.232.64.75/assets/College_logo.png"
          alt="College Logo"
          className="w-12 h-16  rounded-full"
        />
        <div className="text-left leading-tight">
          <span className="truncate text-[16px] uppercase font-extrabold line-clamp-1 text-primary">
            Bishop Heber College
          </span>
          <span className="truncate text-xs line-clamp-1 text-center text-shadow-neutral-600">
            (Autonomous)
          </span>
        </div>
      </div>

    </SidebarHeader>
  );
};

export default HeaderSection;
