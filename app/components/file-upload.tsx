
"use client";

import { useState, useRef } from "react";
import { useAuth } from "@clerk/nextjs";
import {
  MdOutlineFileUpload,
  MdPictureAsPdf,
  MdCheckCircle,
  MdErrorOutline,
} from "react-icons/md";

const url = "https://pdf-rag-server.vercel.app";

export const FileUploadComponent = () => {
  const { userId, isLoaded, isSignedIn } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const handleFileUpload = async (
    ev: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = ev.target.files?.[0];

    if (!file) return;

    setError("");
    setStatus("");

    if (!isLoaded || !isSignedIn || !userId) {
      setError("Please sign in before uploading.");
      return;
    }

    if (file.type !== "application/pdf") {
      setError("Please select a PDF file.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("pdf", file);
      formData.append("userID", userId);

      const res = await fetch(`${url}/upload/pdf`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.message || `Upload failed (${res.status})`);
      }

      setStatus("PDF uploaded and processed successfully!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);

      // Allow selecting the same file again
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto p-3">
      <div className="relative overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 p-8 shadow-2xl transition-all duration-300 hover:border-indigo-500/70">

        {/* Background decoration */}
        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative flex flex-col items-center text-center">

          {/* Upload icon */}
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-400/20 bg-indigo-500/10">
            {loading ? (
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-300/20 border-t-indigo-400" />
            ) : (
              <MdOutlineFileUpload className="text-4xl text-indigo-400" />
            )}
          </div>

          <h2 className="text-xl font-semibold text-white">
            Upload your PDF
          </h2>

          <p className="mt-2 max-w-sm text-sm text-slate-400">
            Upload your documents and start asking questions with AI.
          </p>

          {/* Upload area */}
          <button
            type="button"
            disabled={loading || !isLoaded}
            onClick={() => fileInputRef.current?.click()}
            className="mt-7 flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-600 bg-slate-800/60 px-5 py-8 transition-all duration-300 hover:border-indigo-400 hover:bg-indigo-500/5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <MdPictureAsPdf className="mb-3 text-4xl text-slate-400" />

            <span className="text-sm font-medium text-white">
              {loading ? "Uploading your document..." : "Click to browse PDF"}
            </span>

            <span className="mt-2 text-xs text-slate-500">
              PDF files only
            </span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={handleFileUpload}
          />

          {/* Loading status */}
          {loading && (
            <div className="mt-5 flex items-center gap-2 text-sm text-indigo-300">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-300/30 border-t-indigo-400" />
              Processing PDF and generating embeddings...
            </div>
          )}

          {/* Success */}
          {status && !loading && (
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-400">
              <MdCheckCircle className="text-xl shrink-0" />
              {status}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mt-5 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              <MdErrorOutline className="text-xl shrink-0" />
              {error}
            </div>
          )}

          <p className="mt-6 text-xs text-slate-500">
            Your document will be processed by our AI-powered RAG system.
          </p>
        </div>
      </div>
    </div>
  );
};
