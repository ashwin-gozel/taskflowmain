"use client";

import { useEffect, useRef, useState } from "react";

type Msg = { id: string; role: "user" | "assistant" | "system"; text: string };

declare global {
  interface Window {
    webkitSpeechRecognition?: any;
    SpeechRecognition?: any;
  }
}

export default function ChatBubble() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [listening, setListening] = useState(false);
  const [thinking, setThinking] = useState(false);

  const recRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (open) {
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: "smooth",
        });
      }, 100);
    }
  }, [messages, open]);

  // Setup SpeechRecognition
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) {
      const rec = new SR();
      rec.lang = "en-US";
      rec.interimResults = false;
      rec.continuous = false;

      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript.trim();
        if (transcript) {
          setInput(transcript);
          sendMessage(transcript);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);

      recRef.current = rec;
    }
  }, []);

  function toggleListening() {
    if (!recRef.current) return;
    if (listening) {
      recRef.current.stop();
      setListening(false);
    } else {
      setInput("");
      recRef.current.start();
      setListening(true);
    }
  }

  async function sendMessage(text?: string) {
    const content = (text ?? input).trim();
    if (!content) return;

    const id = crypto?.randomUUID?.() || Math.random().toString(36).substring(2, 10);
    setMessages((m) => [...m, { id, role: "user", text: content }]);
    setInput("");
    setThinking(true);

    try {
      // Call proxy API instead of n8n directly
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: content }),
      });

      const payload = await res.json();
      const replyText = payload.reply || payload.message || JSON.stringify(payload);

      setMessages((m) => [
        ...m,
        { id: crypto?.randomUUID?.() || Math.random().toString(36).substring(2, 10), role: "assistant", text: replyText },
      ]);
    } catch (err: any) {
      setMessages((m) => [
        ...m,
        { id: crypto?.randomUUID?.() || Math.random().toString(36).substring(2, 10), role: "system", text: `Error: ${err?.message}` },
      ]);
    } finally {
      setThinking(false);
    }
  }

  return (
    <>
      {/* Floating toggle button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-5 right-5 z-50 rounded-full shadow-lg p-4 bg-black text-white hover:bg-gray-800"
      >
        💬
      </button>

      {/* Chat window */}
      {open && (
        <div className="fixed inset-10 z-50 flex flex-col rounded-2xl bg-white shadow-2xl border overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-gray-100 border-b font-semibold flex justify-between items-center">
            Assistant
            <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-black">
              ✖
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 p-4 space-y-2 overflow-y-auto text-sm">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`px-3 py-2 rounded-xl shadow ${
                    m.role === "user"
                      ? "bg-black text-white"
                      : m.role === "assistant"
                      ? "bg-gray-200"
                      : "bg-yellow-100"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {thinking && <div className="text-xs text-gray-400">Thinking…</div>}
          </div>

          {/* Input area */}
          <div className="p-3 border-t flex gap-2">
            <button
              onClick={toggleListening}
              className={`px-3 py-2 rounded ${listening ? "bg-red-500 text-white" : "bg-gray-200"}`}
            >
              🎤
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={async (e) => {
                if (e.key === "Enter") await sendMessage();
              }}
              placeholder="Type a message..."
              className="flex-1 px-3 py-2 border rounded"
            />
            <button onClick={() => sendMessage()} className="px-3 py-2 bg-black text-white rounded">
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
}
