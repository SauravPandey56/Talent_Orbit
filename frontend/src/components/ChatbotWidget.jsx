import { useEffect, useRef, useState } from "react";
import { MessageCircle, SendHorizontal, X } from "lucide-react";
import { api, apiErrorMessage } from "../utils/api.js";
import { OrbitLoader } from "./motion/MotionPrimitives.jsx";

const STORAGE_KEY = "jp_chat_v2";
const GREETING = { who: "bot", text: "Ask me about searching for jobs, applying, resumes, tracking applications, or posting a role." };
const SUGGESTIONS = ["How do I search jobs?", "How do I apply?", "Tips for my resume", "Recruiter: post a job"];

function storedMessages() {
  try {
    const messages = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")
      .filter((message) => message && ["user", "bot"].includes(message.who) && typeof message.text === "string")
      .map(({ who, text }) => ({ who, text: text.slice(0, 8000) }));
    return messages.length ? messages : [GREETING];
  } catch {
    return [GREETING];
  }
}

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(storedMessages);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const launcherRef = useRef(null);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40))); }, [messages]);
  useEffect(() => { if (open) listRef.current?.scrollTo({ top: listRef.current.scrollHeight }); }, [messages, open, busy]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  const close = () => { setOpen(false); launcherRef.current?.focus(); };

  const send = async (text) => {
    const message = text.trim();
    if (!message || busy) return;
    setInput("");
    setMessages((current) => [...current, { who: "user", text: message }]);
    setBusy(true);
    try {
      const { data } = await api.post("/chat", { message });
      setMessages((current) => [...current, { who: "bot", text: data.reply }]);
    } catch (error) {
      setMessages((current) => [...current, { who: "bot", text: apiErrorMessage(error, "The assistant could not answer. Try again in a moment.") }]);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section id="chat-panel" aria-label="Help assistant" onKeyDown={(event) => event.key === "Escape" && close()} className="flex max-h-[min(34rem,calc(100dvh-7rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl bg-surface shadow-pop">
          <div className="flex items-center justify-between border-b border-line py-3 pl-5 pr-3">
            <h2 className="font-medium">Help assistant</h2>
            <button type="button" aria-label="Close help assistant" onClick={close} className="btn btn-ghost btn-icon btn-sm"><X size={18} strokeWidth={1.5} aria-hidden="true" /></button>
          </div>
          <div ref={listRef} role="log" aria-live="polite" className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-4 text-sm leading-6">
            {messages.map((message, index) => (
              <p key={index} className={message.who === "user" ? "ml-10 w-fit justify-self-end rounded-xl bg-accent-soft px-3 py-2 text-ink" : "mr-6 whitespace-pre-line text-ink-2"}>{message.text}</p>
            ))}
            {busy && <span className="text-accent"><OrbitLoader label="Assistant is typing" /></span>}
          </div>
          {messages.length === 1 && (
            <ul className="border-t border-line px-3 py-2">
              {SUGGESTIONS.map((question) => <li key={question}><button type="button" disabled={busy} onClick={() => send(question)} className="btn btn-ghost btn-sm w-full justify-start">{question}</button></li>)}
            </ul>
          )}
          <form onSubmit={(event) => { event.preventDefault(); send(input); }} className="flex gap-2 border-t border-line p-3">
            <label htmlFor="chat-message" className="sr-only">Message</label>
            <input ref={inputRef} id="chat-message" className="field" placeholder="Type a question" autoComplete="off" value={input} onChange={(event) => setInput(event.target.value)} />
            <button type="submit" aria-label="Send message" disabled={busy || !input.trim()} className="btn btn-primary btn-icon shrink-0"><SendHorizontal size={16} strokeWidth={1.5} aria-hidden="true" /></button>
          </form>
        </section>
      )}
      <button ref={launcherRef} type="button" onClick={() => (open ? close() : setOpen(true))} aria-expanded={open} aria-controls="chat-panel" aria-label={open ? "Hide help assistant" : "Open help assistant"} className="btn btn-icon h-12 w-12 rounded-full bg-surface text-ink shadow-pop hover:bg-sunken">
        {open ? <X size={20} strokeWidth={1.5} aria-hidden="true" /> : <MessageCircle size={20} strokeWidth={1.5} aria-hidden="true" />}
      </button>
    </div>
  );
}
