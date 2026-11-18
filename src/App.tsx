import { Outlet } from "react-router";
import { BottomNav } from "./components/BottomNav";
import { Sidebar } from "./components/Sidebar";

function App() {
  return (
    <div>
      <Sidebar />
      <div className="md:pl-64">
        <main className="mx-auto flex w-full max-w-6xl flex-col px-4 py-6">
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
