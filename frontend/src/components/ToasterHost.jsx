import { Toaster } from "react-hot-toast";

export default function ToasterHost() {
  return (
    <div aria-live="polite" aria-atomic="true">
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: "var(--card-bg)",
          color: "var(--text-main)",
          border: "1px solid var(--border-subtle)",
          boxShadow: "0 12px 40px rgba(15, 23, 42, 0.1)",
        },
        success: { iconTheme: { primary: "var(--color-emerald)", secondary: "var(--card-bg)" } },
        error: { iconTheme: { primary: "var(--color-danger)", secondary: "var(--card-bg)" } },
      }}
    />
    </div>
  );
}

