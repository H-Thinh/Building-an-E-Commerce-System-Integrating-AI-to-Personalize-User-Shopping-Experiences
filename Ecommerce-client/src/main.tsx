import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { store } from "./redux/store/store.ts";
import { Provider } from "react-redux";
import ScrollToTop from "./utils/scrollTop/ScrollToTop.tsx";
import { BrowserRouter as Router } from "react-router-dom";
import { AppProviders } from "./AppProviders.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <AppProviders>
        <Router>
          <ScrollToTop />
          <App />
        </Router>
      </AppProviders>
    </Provider>
  </StrictMode>,
);
