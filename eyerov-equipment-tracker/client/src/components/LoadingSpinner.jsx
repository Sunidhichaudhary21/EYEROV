export const LoadingSpinner = ({ label = 'Loading...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-[#F5F8FE] via-[#EEF4FE] to-[#E6EFFC] px-4">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-[#1146A6]" />
          <p className="text-sm font-medium text-slate-600">{label}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-3 py-12 text-slate-500">
      <div className="h-6 w-6 animate-spin rounded-full border-[3px] border-blue-100 border-t-[#1146A6]" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
};
