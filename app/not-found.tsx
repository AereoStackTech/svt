import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F8] px-4 text-center">
      <div className="max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-black text-emerald-700">404</p>
        <h1 className="text-2xl font-black text-slate-900">الصفحة غير موجودة</h1>
        <p className="text-sm leading-relaxed text-slate-600">
          عذراً، لم نتمكن من العثور على الصفحة التي تبحث عنها. يمكنك العودة إلى الصفحة الرئيسية لمتابعة دروس SVT والفيزياء والكيمياء.
        </p>
        <Link
          href="/"
          className="inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-emerald-700"
        >
          العودة إلى الرئيسية
        </Link>
      </div>
    </main>
  );
}
