import { Compiler } from "@/components/compiler/Compiler";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur-sm z-10">
        <div className="container mx-auto px-4 py-4 flex items-center">
            <div className="flex items-center gap-2">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-7 w-7 text-primary"
                    >
                    <path d="m14 10-5.5 5.5a.707.707 0 0 1-1 0l-2-2a.707.707 0 0 1 0-1L10 8" />
                    <path d="M16 16 12 4" />
                    <path d="m20 10-5.5 5.5a.707.707 0 0 1-1 0l-2-2a.707.707 0 0 1 0-1L16 8" />
                </svg>
                <h1 className="text-2xl font-bold font-headline tracking-tight">
                    CodeForge
                </h1>
            </div>
        </div>
      </header>
      <main className="flex-grow container mx-auto p-4 flex flex-col">
        <Compiler />
      </main>
    </div>
  );
}
