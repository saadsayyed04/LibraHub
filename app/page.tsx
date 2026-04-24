import Link from "next/link";
import {
  BookOpen,
  Users,
  ArrowRight,
  Shield,
  GraduationCap,
  BarChart3,
  Bell,
  Clock,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* ---- Hero / Navbar ---- */}
      <header className="sticky top-0 z-50 border-b border-surface-200 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white">
              <BookOpen size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight text-surface-900">
              Libra<span className="text-primary-600">Hub</span>
            </span>
          </div>
          <nav className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-surface-700 transition hover:bg-surface-100"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-primary-700 active:scale-[0.98]"
            >
              Get Started
            </Link>
          </nav>
        </div>
      </header>

      {/* ---- Hero Section ---- */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        {/* Decorative blobs */}
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-primary-400/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-32 h-[500px] w-[500px] rounded-full bg-primary-500/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
          <div className="max-w-2xl animate-fade-in-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Now with real-time updates
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Modern Library
              <br />
              <span className="text-primary-200">Management</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-primary-100">
              Streamline book cataloging, member management, and circulation
              tracking — all in one beautiful, real-time dashboard.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/login"
                className="group inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-primary-700 shadow-lg transition hover:shadow-xl active:scale-[0.98]"
              >
                Open Dashboard
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Register as Student
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---- Features ---- */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-600">
              Everything you need
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-surface-900 sm:text-4xl">
              Powerful features for every role
            </h2>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 stagger-children">
            {[
              {
                icon: Shield,
                title: "Librarian Dashboard",
                desc: "Full control over books, members, checkouts, fines, and reports.",
                color: "bg-primary-100 text-primary-600",
              },
              {
                icon: GraduationCap,
                title: "Student Portal",
                desc: "Browse, borrow, renew books, and manage fines seamlessly.",
                color: "bg-emerald-100 text-emerald-600",
              },
              {
                icon: BarChart3,
                title: "Analytics & Reports",
                desc: "Circulation trends, member activity, and financial insights.",
                color: "bg-amber-100 text-amber-600",
              },
              {
                icon: Bell,
                title: "Real-time Alerts",
                desc: "Due reminders, overdue notices, and fine notifications.",
                color: "bg-violet-100 text-violet-600",
              },
            ].map((f) => (
              <div
                key={f.title}
                className="group rounded-2xl border border-surface-200 bg-white p-6 shadow-card transition-all duration-300 hover:shadow-card-hover hover:-translate-y-1"
              >
                <div
                  className={`mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl ${f.color} transition-transform group-hover:scale-110`}
                >
                  <f.icon size={22} />
                </div>
                <h3 className="text-lg font-semibold text-surface-900">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-surface-500">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- Role Cards ---- */}
      <section className="bg-surface-100 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2">
            {/* Librarian */}
            <div className="rounded-2xl border border-surface-200 bg-white p-8 shadow-card animate-fade-in-up">
              <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-white">
                <Shield size={26} />
              </div>
              <h3 className="text-2xl font-bold text-surface-900">
                For Librarians
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-surface-600">
                {[
                  "Manage books, members, and loans",
                  "Process checkouts & returns",
                  "Track fines and payments",
                  "Generate detailed reports",
                  "Configure system settings",
                  "View audit activity logs",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Clock
                      size={16}
                      className="mt-0.5 shrink-0 text-primary-500"
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/login"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-700 active:scale-[0.98]"
              >
                Librarian Login
                <ArrowRight size={16} />
              </Link>
            </div>

            {/* Student */}
            <div className="rounded-2xl border border-surface-200 bg-white p-8 shadow-card animate-fade-in-up">
              <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                <GraduationCap size={26} />
              </div>
              <h3 className="text-2xl font-bold text-surface-900">
                For Students
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-surface-600">
                {[
                  "Browse and search the catalog",
                  "Borrow and return books",
                  "Renew active loans",
                  "View borrowing history",
                  "Pay fines online",
                  "Receive due-date reminders",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Clock
                      size={16}
                      className="mt-0.5 shrink-0 text-emerald-500"
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 active:scale-[0.98]"
              >
                Student Registration
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---- Footer ---- */}
      <footer className="border-t border-surface-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex items-center justify-center gap-2">
            <BookOpen size={18} className="text-primary-600" />
            <span className="font-semibold text-surface-900">
              Libra<span className="text-primary-600">Hub</span>
            </span>
          </div>
          <p className="mt-2 text-sm text-surface-500">
            &copy; {new Date().getFullYear()} LibraHub. Built with Next.js &
            Firebase.
          </p>
        </div>
      </footer>
    </div>
  );
}
