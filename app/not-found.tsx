import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm uppercase tracking-[0.15em] text-slate-400">404</p>
      <h1 className="mt-2 text-3xl font-semibold">Basket not found</h1>
      <p className="mt-2 text-slate-300">The basket may have been removed or never existed.</p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-cyan-300 px-5 py-2 text-sm font-semibold text-slate-900"
      >
        Back to marketplace
      </Link>
    </div>
  );
}
