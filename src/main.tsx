import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-500.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-600.css";
import "@fontsource/manrope/latin-700.css";
import "@fontsource/manrope/latin-800.css";
import "@fontsource/unbounded/latin-400.css";
import "@fontsource/unbounded/latin-500.css";
import App from "./App";
import ErrorBoundary from "./ErrorBoundary";
import { InstallProvider } from "./InstallButton";
import "./styles.css";
import "./access.css";
import "./communications.css";
import "./refinements.css";
import "./theme.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <InstallProvider>
        <App />
      </InstallProvider>
    </ErrorBoundary>
  </React.StrictMode>,
);
