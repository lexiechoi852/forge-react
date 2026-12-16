import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { RouterProvider } from "react-router";
import { UpdatePrompt } from "./components/UpdatePrompt";
import router from "./routes";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
    {/* Outside the router, so sign-in pages get updates too. */}
    <UpdatePrompt />
  </StrictMode>,
);
