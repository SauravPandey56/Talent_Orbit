import { Toaster } from "react-hot-toast";

export default function ToasterHost() {
  return (
    <Toaster
      position="top-center"
      containerStyle={{ top: 76 }}
      toastOptions={{
        duration: 4000,
        style: { background: "rgb(var(--surface))", color: "rgb(var(--ink))", boxShadow: "var(--shadow-pop)", borderRadius: "10px", fontSize: "14px", maxWidth: "min(26rem, calc(100vw - 2rem))" },
        success: { iconTheme: { primary: "rgb(var(--good))", secondary: "rgb(var(--surface))" } },
        error: { duration: 6000, iconTheme: { primary: "rgb(var(--bad))", secondary: "rgb(var(--surface))" } },
      }}
    />
  );
}
