import { Anchor, ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';

export const NotFoundPage = () => (
  <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#F5F8FE] via-[#EEF4FE] to-[#E6EFFC] px-4 py-12 text-center">
    {/* Soft ocean wave backdrop matching login page */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden leading-none"
    >
      <svg
        viewBox="0 0 1440 240"
        preserveAspectRatio="none"
        className="h-40 w-full sm:h-52"
      >
        <path
          fill="#C7DCFC"
          fillOpacity="0.45"
          d="M0,128 C180,56 360,36 560,92 C780,154 960,180 1160,118 C1280,82 1370,68 1440,78 L1440,240 L0,240 Z"
        />
        <path
          fill="#A9C8FA"
          fillOpacity="0.38"
          d="M0,168 C220,118 420,112 640,156 C860,200 1080,192 1260,136 C1340,112 1398,104 1440,110 L1440,240 L0,240 Z"
        />
      </svg>
    </div>

    <div className="relative z-10 flex w-full max-w-md flex-col items-center">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1B57C6] to-[#1140A0] text-white shadow-md shadow-blue-900/15">
          <Anchor className="h-5 w-5" />
        </div>
        <div className="text-left leading-tight">
          <p className="text-[17px] font-bold tracking-tight text-slate-900">
            EyeROV
          </p>
          <p className="text-[11px] font-medium text-slate-500">
            Marine Robotics Fleet
          </p>
        </div>
      </div>

      <div className="w-full rounded-2xl border border-blue-100/80 bg-white/95 p-8 shadow-[0_18px_50px_-15px_rgba(30,64,175,0.12)] backdrop-blur-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#1146A6] ring-1 ring-blue-100">
          <Compass className="h-7 w-7" />
        </div>
        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1146A6]">
          404 Error
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          The requested view does not exist or has moved. Return to the
          dashboard to continue managing equipment.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#1146A6] to-[#1A58C9] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-800/20 transition hover:from-[#0E3B8D] hover:to-[#154BB0]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  </div>
);
