export const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F6F9] px-4">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-brand-600" />
          <p className="text-sm font-medium text-slate-600">{label}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-3 py-12 text-slate-500">
      <div className="h-6 w-6 animate-spin rounded-full border-[3px] border-slate-200 border-t-brand-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
};
