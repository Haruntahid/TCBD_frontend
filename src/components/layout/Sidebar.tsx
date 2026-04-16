import { Link, useLocation } from "react-router-dom";
import { Package, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { Badge } from "../ui/badge";

export const Sidebar = () => {
  const { pathname } = useLocation();
  const user = useAuthStore((state) => state.user);

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Inventory", path: "/inventory", icon: Package },
  ];

  return (
    <div className="w-64 border-r border-border bg-card flex flex-col hidden md:flex">
      <div className="p-6 border-b border-border flex items-center gap-3 h-16">
        <div className="bg-primary text-primary-foreground p-1.5 rounded-md">
          <Package size={20} />
        </div>
        <span className="font-bold text-lg tracking-tight">
          TCBD<span className="text-muted-foreground font-normal"></span>
        </span>
      </div>

      <div className="p-4 flex-1">
        <nav className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all group",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <Icon
                  size={18}
                  className={cn(
                    isActive
                      ? "text-primary-foreground"
                      : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm font-medium">
            {user?.name.charAt(0)}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium">{user?.name}</span>
            <Badge variant="outline" className="w-fit text-[10px] h-4 mt-0.5">
              {user?.role}
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
};
