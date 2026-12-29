import { useState } from "react";
import { Input } from "./index.jsx";

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input {...props} type={visible ? "text" : "password"} />
      <button type="button" aria-pressed={visible} aria-label="Show password" onClick={() => setVisible((value) => !value)} className="absolute right-0 top-0 min-h-6 rounded text-sm text-ink-2 hover:text-ink">{visible ? "Hide" : "Show"}</button>
    </div>
  );
}
