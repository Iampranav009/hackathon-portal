import { ArrowRight, Heart } from "lucide-react";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-screen items-center justify-center px-4 py-16">
      <div className="card max-w-lg text-center sm:p-10">
        <p className="tag">Error 404</p>
        <h1 className="mt-4 text-4xl sm:text-5xl">This page skipped the hackathon.</h1>
        <p className="mt-3 text-base">The link may be old or mistyped. Every event is still one tap away.</p>
        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <a href="/" className="button text-sm">
            Back to home <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <a href="/swipe" className="button button-white text-sm">
            <Heart className="h-4 w-4" aria-hidden="true" /> Swipe hackathons
          </a>
        </div>
      </div>
    </main>
  );
}
