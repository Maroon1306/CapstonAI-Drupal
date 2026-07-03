import "./styles.css";
import "./i18n";
import { createRoot } from "react-dom/client";
import { App } from "./App";

const container = document.getElementById("capston-root");

if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
