import { NavLink } from "react-router";
import { navigationItems } from "../navigation";

export function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 flex border-t border-gray-100 bg-white px-2 py-1">
      {navigationItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className="flex flex-1 flex-col items-center gap-1 py-1 text-xs"
        >
          {({ isActive }) => (
            <>
              <span
                className={`rounded-lg py-1.5 px-3 ${
                  isActive ? "bg-lime-400 text-black" : "text-gray-400"
                }`}
              >
                <Icon size={18} />
              </span>
              <span className={isActive ? "text-black" : "text-gray-400"}>
                {label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
