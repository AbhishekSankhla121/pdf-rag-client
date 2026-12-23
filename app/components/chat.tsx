

"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import {
  MdSend,
  MdPerson,
  MdAutoAwesome,
  MdPictureAsPdf,
  MdExpandMore,
  MdRefresh,
} from "react-icons/md";

const API_URL = "https://pdf-rag-server.vercel.app";

interface Source {
  id: string;
  score: number;
  payload: {
    text: string;
    filePath: string;
    page: number;
  };
}

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
}

export const ChatComponent = () => {
  const { userId, isLoaded, isSignedIn } = useAuth();

  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I'm your AI PDF assistant. Ask me anything about the documents you've uploaded.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    const message = input.trim();

    if (!message || loading) return;

    if (!isLoaded || !isSignedIn || !userId) {
      setError("Please sign in to use PDF chat.");
      return;
    }

    const userMessage: Message = {
      role: "user",
      content: message,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          userID: userId,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result?.message || "Unable to get a response from AI."
        );
      }

      const aiMessage: Message = {
        role: "assistant",
        content:
          result?.data?.respose ||
          result?.data?.response ||
          "I couldn't generate an answer.",
        sources: result?.data?.payload || [],
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    if (loading) return;

    setMessages([
      {
        role: "assistant",
        content:
          "Chat cleared! Ask me anything about your uploaded PDFs.",
      },
    ]);

    setError("");
  };

  return (
    <div className="flex h-[85vh] min-h-[550px] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-2xl">

      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/15">
            <MdAutoAwesome className="text-2xl text-indigo-400" />
          </div>

          <div>
            <h2 className="font-semibold text-white">
              PDF AI Assistant
            </h2>
            <p className="text-xs text-slate-400">
              Ask questions about your documents
            </p>
          </div>
        </div>

        <button
          onClick={clearChat}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-40"
        >
          <MdRefresh className="text-lg" />
          <span className="hidden sm:block">Clear chat</span>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-6 overflow-y-auto px-4 py-6 sm:px-6">

        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex gap-3 ${
              message.role === "user"
                ? "flex-row-reverse"
                : "flex-row"
            }`}
          >
            {/* Avatar */}
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                message.role === "user"
                  ? "bg-indigo-600"
                  : "bg-slate-800"
              }`}
            >
              {message.role === "user" ? (
                <MdPerson className="text-xl text-white" />
              ) : (
                <MdAutoAwesome className="text-xl text-indigo-400" />
              )}
            </div>

            {/* Message content */}
            <div
              className={`max-w-[85%] sm:max-w-[75%] ${
                message.role === "user" ? "text-right" : ""
              }`}
            >
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-7 ${
                  message.role === "user"
                    ? "rounded-tr-sm bg-indigo-600 text-white"
                    : "rounded-tl-sm border border-slate-800 bg-slate-900 text-slate-200"
                }`}
              >
                <p className="whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              </div>

              {/* Retrieved document sources */}
              {message.role === "assistant" &&
                message.sources &&
                message.sources.length > 0 && (
                  <div className="mt-3 space-y-2 text-left">
                    <p className="flex items-center gap-2 text-xs font-medium text-slate-400">
                      <MdPictureAsPdf className="text-red-400" />
                      Retrieved document sources (
                      {message.sources.length})
                    </p>

                    {message.sources.map((source) => (
                      <details
                        key={source.id}
                        className="group rounded-xl border border-slate-800 bg-slate-900/70"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-3">
                          <div className="flex min-w-0 items-center gap-2">
                            <MdPictureAsPdf className="shrink-0 text-xl text-red-400" />

                            <div className="min-w-0">
                              <p className="truncate text-xs font-medium text-slate-200">
                                {source.payload.filePath.split("/").pop()}
                              </p>

                              <p className="text-xs text-slate-500">
                                Page {source.payload.page} · Similarity:{" "}
                                {(source.score * 100).toFixed(1)}%
                              </p>
                            </div>
                          </div>

                          <MdExpandMore className="shrink-0 text-slate-400 transition group-open:rotate-180" />
                        </summary>

                        <div className="border-t border-slate-800 p-3">
                          <p className="whitespace-pre-wrap text-xs leading-6 text-slate-400">
                            {source.payload.text}
                          </p>
                        </div>
                      </details>
                    ))}
                  </div>
                )}
            </div>
          </div>
        ))}

        {/* Loading animation */}
        {loading && (
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800">
              <MdAutoAwesome className="text-xl text-indigo-400" />
            </div>

            <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-800 bg-slate-900 px-5 py-4">
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.3s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400 [animation-delay:-0.15s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-indigo-400" />
              <span className="ml-2 text-xs text-slate-400">
                AI is thinking...
              </span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Error */}
      {error && (
        <div className="mx-4 mb-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {/* Input area */}
      <div className="border-t border-slate-800 bg-slate-900/80 p-4 sm:p-5">
        <div className="flex items-end gap-3 rounded-2xl border border-slate-700 bg-slate-950 p-2 transition focus-within:border-indigo-500">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask something about your PDF..."
            rows={1}
            disabled={loading}
            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-slate-500 disabled:opacity-50"
          />

          <button
            onClick={sendMessage}
            disabled={!input.trim() || loading || !isLoaded}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-40"
            aria-label="Send message"
          >
            <MdSend className="text-xl" />
          </button>
        </div>

        <p className="mt-3 text-center text-xs text-slate-500">
          Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </div>
  );
};
