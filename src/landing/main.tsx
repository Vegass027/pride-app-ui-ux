import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/onest";
import "@fontsource-variable/geist-mono";
import "../styles/index.css";
import "./landing.css";
import Landing from "./Landing";

createRoot(document.getElementById("root") as HTMLElement).render(
  <StrictMode>
    <Landing />
  </StrictMode>,
);
