import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./styles/base.css";
import "./styles/home.css";
import "./styles/pages.css";
import App from "./app.jsx";

// Visit stats for the public site only. Loaded on demand, so Firebase stays out
// of the first download; it starts once the page is ready.
if (!/^\/(admin|login)/.test(window.location.pathname)) {
  import("./firebase").then(({ startAnalytics }) => startAnalytics());
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
