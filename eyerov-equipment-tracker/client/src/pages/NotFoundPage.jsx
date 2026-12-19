import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export const NotFoundPage = () => (
  <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F6F9] px-4 text-center">
    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-white text-brand-600 shadow-card">
      <Compass className="h-8 w-8" />
    </div>
    <p className="mt-5 text-sm font-semibold uppercase tracking-widest text-brand-600">
      404 Error
    </p>
    <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
      Page not found
    </h1>
    <p className="mt-2 max-w-sm text-sm text-slate-500">
      The requested view does not exist or has moved. Return to the dashboard to
      continue managing equipment.
    </p>
    <Link
      to="/"
      className="mt-6 inline-flex items-center justify-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
    >
      Back to Dashboard
    </Link>
  </div>
);
