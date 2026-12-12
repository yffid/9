import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[#14110E] text-[#F5EFE6] flex flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-xs tracking-[0.25em] text-[#D49A56] uppercase">
        7ARA · 404
      </p>
      <h1 className="font-display text-4xl sm:text-6xl font-bold mt-3 text-[#FAF8F4]">
        الصفحة غير موجودة
      </h1>
      <p className="mt-4 text-sm sm:text-base text-[#C7BBA8] max-w-md">
        يمكنك العودة إلى الصفحة الرئيسية لمقهى الحارة في المندرة بحري، الإسكندرية.
      </p>
      <Link
        href="/"
        className="mt-8 inline-flex items-center px-6 py-3 text-sm font-semibold rounded-sm bg-[#E8DFD1] text-[#14110E] hover:bg-white transition-colors"
      >
        العودة إلى الحارة
      </Link>
    </main>
  );
}
