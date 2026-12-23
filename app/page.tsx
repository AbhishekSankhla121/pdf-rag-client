
"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import { FileUploadComponent } from "./components/file-upload";
import { ChatComponent } from "./components/chat";

export default function Home() {
  const { signOut } = useClerk();
  const { isLoaded, isSignedIn } = useUser();

  return (
    <div className="min-h-screen w-screen bg-slate-950 text-white">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-6 py-4">
        <h1 className="text-xl font-bold">
          PDF AI Assistant
        </h1>

        {isLoaded && isSignedIn && (
          <button
            onClick={() => signOut()}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Logout
          </button>
        )}
      </header>

      {/* Main content */}
      <main className="flex min-h-[calc(100vh-65px)]">
        <div className="flex w-[30%] items-center justify-center p-4">
          <FileUploadComponent />
        </div>

        <div className="flex w-[70%] items-center justify-center border-l border-slate-800 p-4">
          <ChatComponent />
        </div>
      </main>
    </div>
  );
}
