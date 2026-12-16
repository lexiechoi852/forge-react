import { Outlet } from "react-router";
import { BottomNav } from "./components/BottomNav";
import { Sidebar } from "./components/Sidebar";

function App() {
  return (
    <div>
      <Sidebar />
      <div className="md:pl-64">
        {/* On phones the fixed BottomNav overlays the page, so leave room below the content,
            plus the home-bar area on phones that have one. */}
        <main className="mx-auto flex w-full max-w-6xl flex-col px-4 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] md:pb-6">
          <Outlet />
        </main>
      </div>

      <div className="md:hidden">
        <BottomNav />
      </div>
    </div>
  );
}

export default App;
