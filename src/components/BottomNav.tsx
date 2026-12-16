import { LogOut } from "lucide-react";
import { Link, useLocation } from "react-router";
import { authClient } from "../auth";
import { isNavItemActive, navigationItems } from "../navigation";

export function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav className="fixed inset-x-0 bottom-0 flex border-t border-gray-100 bg-white px-2 pt-1 pb-[calc(0.25rem+env(safe-area-inset-bottom))]">
      {navigationItems.map((item) => {
        const { to, label, icon: Icon } = item;
        const isActive = isNavItemActive(item, pathname);
        return (
          <Link
            key={to}
            to={to}
            aria-current={isActive ? "page" : undefined}
            className="flex flex-1 flex-col items-center gap-1 py-1 text-xs"
          >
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
          </Link>
        );
      })}
      <button
        type="button"
        onClick={() => void authClient.signOut()}
        className="flex flex-1 cursor-pointer flex-col items-center gap-1 py-1 text-xs text-gray-400"
      >
        <span className="rounded-lg py-1.5 px-3">
          <LogOut size={18} aria-hidden="true" />
        </span>
        <span>Sign out</span>
      </button>
    </nav>
  );
}
