import React from "react";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/fraunces/wght.css";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./styles.css";
import { installMotionTokens } from "./components/motion/motionTokens.js";
import { AuthProvider } from "./state/AuthContext.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import ThemeProvider from "./theme/ThemeProvider.jsx";

installMotionTokens();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeProvider>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </ThemeProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
