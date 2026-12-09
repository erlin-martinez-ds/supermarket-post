import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { invoke } from "@tauri-apps/api/core";

import "./index.css";

import App from "./App.tsx";
import { AuthProvider } from "./context/AuthContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
);

const showWindowWhenReady = async () => {
  await document.fonts.ready;

  await Promise.all(
    Array.from(document.images, (image) =>
      image.decode().catch(() => undefined),
    ),
  );

  setTimeout(() => {
    void invoke("show_main_window").catch((error) => {
      console.error(
        "Could not show Tauri window",
        error,
      );
    });
  }, 0);
};

void showWindowWhenReady();