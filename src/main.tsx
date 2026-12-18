import React from "react";
import ReactDOM from "react-dom/client";
import "../index.css";
import "./design.css";
import "./frosted-glass.css";
import "./design-variants.css";
import "./settings.css";
import "./game-ux.css";
import "./install.css";
import App from "./App";
import { ErrorBoundary } from "./components/ui/ErrorBoundary";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
