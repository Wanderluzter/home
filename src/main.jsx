import "./storage.js";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import HearthApp from "../hearth-app.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <div className="min-h-screen p-0 sm:p-4">
      <div className="mx-auto max-w-6xl">
        <HearthApp />
      </div>
    </div>
  </StrictMode>
);
