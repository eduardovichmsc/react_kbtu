import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter } from "react-router";
import { RouterContext } from "@/layouts/routes";
import { registerServiceWorker } from "@/services/pwa.service";

registerServiceWorker();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter useTransitions={false}>
      <RouterContext />
    </BrowserRouter>
  </StrictMode>,
);
