import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70svh] max-w-[1200px] flex-col items-start justify-center gap-5 px-4 sm:px-6">
      <h1 className="text-4xl font-extrabold sm:text-6xl">No page at this address</h1>
      <p className="text-lg text-muted">The link may be old. All the projects are on the home page.</p>
      <Link href="/" className="btn btn-main">Go to the home page</Link>
    </div>
  );
}
