import { Outlet } from "react-router";
import { BottomNav } from "./components/BottomNav";
import { Sidebar } from "./components/Sidebar";

function App() {
  return (
    <div>
      <Sidebar />
      <main className="mx-auto w-full max-w-6xl px-4 py-6 flex flex-col">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}

export default App;
