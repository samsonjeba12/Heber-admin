import {
 
  BookOpen,
  BookOpenText,
  BriefcaseBusiness,
  Building,
  Building2,
  CalendarSearch,
  ChartNoAxesColumnIcon,
  CheckCheckIcon,
  ChevronRight,
  FileChartLine,
  GraduationCap,
  HousePlus,
  LucideCalendarSearch,
  NotebookPen,
  School,
  ShieldUser,
  User,
  UserStar,
  UserCog2,
  SearchCheck,
  Users,
  Presentation,
  TrendingUp,
  Grid,  
  Settings2
} from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
} from "../ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { Link } from "react-router";
import { toast } from "sonner";

type IconType = React.ComponentType<{
  className?: string;
}>;

export interface MenuItemType {
  title: string;
  icon: IconType;
  items: {
    title: string;
    icon?: IconType;
    href: string;
  }[];
}
export const menuItems: MenuItemType[] = [
  {
    title: "enterprise",
    icon: Building2,
    items: [
      {
        title: "programmes",
        icon: BookOpenText,
        href: "/programmes",
      },
      {
        title: "departments",
        icon: School,
        href:"/departments"
      },
      {
        title: "courses",
        icon: NotebookPen,
        href:"/courses"
      },
      {
        title: "Time Table",
        icon: NotebookPen,
        href:"/time_table"
      }, 
      {
        title: "Staff TimeTable",
        icon: NotebookPen,
        href:"/staff/timetable"
      }, 
      {
        title: "Academic Calender",
        icon: LucideCalendarSearch,
        href:"/calender"
      },
      {
        title: "Student Attendance",
        icon: CheckCheckIcon,
        href:"/staff/attendance"
      },
      {
        title: "Nominal Roll",
        icon: CheckCheckIcon,
        href:"/student/nominal_list"
      },
      {
        title: "Staff Management",
        icon: User,
        href:"/staff/create"
      },
      {
        title: "Student Management",
        icon: User,
        href:"/student/management"
      },
      {
        title: "Club Management",
        icon: GraduationCap,
        href:"/academic/partfive"
      },
    ],
  },
  {
    title:"Exam Management",
    icon:BookOpen,
    items:[
      {
        title:"Schedule Exam",
        icon:ChartNoAxesColumnIcon,
        href:"/exam/schedule",
      },
      {
        title:"Invigilation Duty",
        icon:UserStar,
        href:"/exam/duty",
      }
    ]
  },
  {
    title: "Mentorship",
    icon: UserCog2,
    
    items: [
      {
        title: "Dashboard",
        icon: SearchCheck,
        href: "/mentor/dashboard",
      
      },
      {
        title: "Register Mentee",
        icon: Users,
        href: "/mentor/register",
      
      },
      {
        title: "Assigned Staff and Mentees",
        icon: Presentation,
        href: "/mentor/assign",
       
      }, 
      {
        title: "Mentoring Form Activities",
        icon: TrendingUp,
        href: "/mentor/form",
       
      },
      {
        title: "Mentee Details Report",
        icon: Grid,
        href: "/mentor/reports/mentee-details",
      
      },
      {
        title: "Department Mentorship Report",
        icon: Users,
        href: "/mentor/reports/department",
      
      },
      {
        title: "Student Mentoring System",
        icon: GraduationCap,
        href: "/mentor/reports/student-system",
      
      }
    ]
  },
  {
    title:"hostel",
    icon:HousePlus,
    items:[
      {
        title:"hostel details",
        icon:HousePlus,
        href:"/hostel",
      },
      {
        title:"warden details",
        icon:UserStar,
        href:"/hostelwardens",
      }
    ]
  },
  // {
  //   title:"result",
  //   icon:House,
  //   items:[
  //     {
  //       title:"CIA result",
  //       href:""
  //     },
  //     {
  //       title:"ESE result",
  //       href:""
  //     }
  //   ]
  // },
  {
    title:"admission",
    icon:ShieldUser,
    items:[
      {
        title:"UG Admission",
        icon:GraduationCap,
        href:""
      },
      {        
        title:"PG Admission",
        icon:GraduationCap,
        href:""
      },
      {
        title:"Both Admission",
        icon:GraduationCap,
        href:""
      }
    ]
  },
  {
    title:"placement details",
    icon:BriefcaseBusiness,
    items:[
      {
        title:"placement report",
        icon:FileChartLine,
        href:""
      },
      {
        title:"recruiter's details",
        icon:Building,
        href:""
      },
      {
        title:"upcomming event",
        icon:CalendarSearch,
        href:""
      }

    ]
  },
  {
    title:"Settings",
    icon:BriefcaseBusiness,
    items:[
      {
        title:"Timetable",
        icon:FileChartLine,
        href:"settings/timetable/"
      },
      {
        title:"Student Attendance Init",
        icon:Settings2,
        href:"settings/student-attendance/"
      },
      {
        title:"Daily Report Submission",
        icon:NotebookPen,
        href:"settings/daily-report/"
      },
      {
        title:"recruiter's details",
        icon:Building,
        href:""
      },
      {
        title:"upcomming event",
        icon:CalendarSearch,
        href:""
      }

    ]
  }
];
const NavSection = () => {
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <SidebarMenuItem key={item.title}>
                <Collapsible
                  className="group/collapsible [&[data-state=open]>button>svg:first-child]:rotate-90"
                  defaultOpen
                >
                  <CollapsibleTrigger asChild>
                    <SidebarMenuButton>
                      <ChevronRight className="transition-transform size-4" />
                      <IconComponent className="size-4 shrink-0" />
                      <span className="capitalize whitespace-nowrap">
                        {item.title}
                      </span>
                    </SidebarMenuButton>
                  </CollapsibleTrigger>

                  <CollapsibleContent>
                    <SidebarMenuSub>
                      {item.items.map((subitem) => {
                        const SubIcon = subitem.icon!;
                        return (
                          <div key={subitem.title}>
                            <SidebarMenuButton>
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Link
                                      to={subitem.href}
                                      className="w-full flex justify-left capitalize items-center gap-2 pl-2"
                                      onClick={() =>
                                        subitem.href === "#" &&
                                        toast.info(
                                          `${subitem.title} feature is under construction. Please check back soon!🚧`
                                        )
                                      }
                                    >
                                      {subitem.icon ? (
                                        <SubIcon className="size-4 shrink-0" />
                                      ) : (
                                        <div className="pl-4" />
                                      )}

                                      {/* Text */}
                                      <span className="whitespace-nowrap">
                                        {subitem.title}
                                      </span>
                                    </Link>
                                  </TooltipTrigger>

                                  {/* Tooltip Content */}
                                  <TooltipContent side="right">
                                    {subitem.title}
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </SidebarMenuButton>
                          </div>
                        );
                      })}
                    </SidebarMenuSub>
                  </CollapsibleContent>
                </Collapsible>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
};

export default NavSection;
