import Link from "next/link";
import { BookOpen, Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-50 px-4">
      <div className="text-center max-w-md animate-fade-in">
        {/* Big 404 */}
        <div className="relative mb-8">
          <p className="text-[120px] sm:text-[160px] font-black text-surface-100 leading-none select-none">
            404
          </p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary-100 animate-scale-in">
              <BookOpen size={36} className="text-primary-600" />
            </div>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-surface-900">
          Page not found
        </h1>
        <p className="mt-2 text-surface-500">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-primary-700 active:bg-primary-800"
          >
            <Home size={16} />
            Go Home
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-surface-300 bg-white px-5 py-2.5 text-sm font-semibold text-surface-700 shadow-sm transition-colors hover:bg-surface-50"
          >
            <ArrowLeft size={16} />
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
