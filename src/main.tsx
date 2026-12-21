import React from "react";
import ReactDOM from "react-dom/client";
// Stylesheets are imported first so they load in this order (later files can refine earlier ones):
import "./styles/theme.css";
import "./styles/global.css";
import "./styles/navbar.css";
import "./styles/hero.css";
import "./styles/social.css";
import "./styles/projects.css";
import "./styles/sections.css";
import "./styles/contact.css";
import "./styles/features.css";
import "./styles/blog.css";
import "./styles/demo.css";
import "./styles/voice-tour.css";
import "./styles/responsive.css";
import { I18nProvider } from "./i18n/I18nProvider";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <I18nProvider>
      <App />
    </I18nProvider>
  </React.StrictMode>,
);
