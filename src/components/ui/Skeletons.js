export function StorePageSkeleton({ variant = 'catalog' }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F7] text-[#22161A] overflow-x-hidden">
      {/* Header placeholder */}
      <div className="border-b border-[#EDE2E5] bg-white">
        <div className="h-7 bg-[#24141B]" />
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 h-[70px] sm:h-[74px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="skeleton h-10 w-10 rounded-full" />
            <div className="skeleton h-5 w-36 rounded-md" />
          </div>
          <div className="hidden lg:flex items-center gap-6">
            <div className="skeleton h-3 w-14 rounded" />
            <div className="skeleton h-3 w-16 rounded" />
            <div className="skeleton h-3 w-20 rounded" />
          </div>
          <div className="flex items-center gap-2">
            <div className="skeleton h-9 w-32 sm:w-48 rounded-full" />
            <div className="skeleton h-9 w-20 rounded-full" />
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {variant === 'detail' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-start">
            <div className="space-y-4">
              <div className="skeleton aspect-[3/4] w-full rounded-3xl" />
              <div className="flex gap-3">
                <div className="skeleton w-20 h-24 rounded-2xl" />
                <div className="skeleton w-20 h-24 rounded-2xl" />
                <div className="skeleton w-20 h-24 rounded-2xl" />
              </div>
            </div>
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#EDE2E5] space-y-4">
              <div className="skeleton h-6 w-32 rounded-full" />
              <div className="skeleton h-9 w-4/5 rounded-lg" />
              <div className="skeleton h-4 w-28 rounded" />
              <div className="skeleton h-10 w-40 rounded-lg" />
              <div className="flex gap-2.5 pt-2">
                <div className="skeleton h-10 w-24 rounded-2xl" />
                <div className="skeleton h-10 w-24 rounded-2xl" />
              </div>
              <div className="grid grid-cols-4 gap-2 pt-2">
                <div className="skeleton h-12 rounded-2xl" />
                <div className="skeleton h-12 rounded-2xl" />
                <div className="skeleton h-12 rounded-2xl" />
                <div className="skeleton h-12 rounded-2xl" />
              </div>
              <div className="skeleton h-14 w-full rounded-full mt-3" />
              <div className="skeleton h-12 w-full rounded-full" />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="skeleton h-3 w-40 rounded" />
              <div className="skeleton h-9 w-64 rounded-lg" />
            </div>
            <div className="bg-white rounded-2xl border border-[#EDE2E5] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="skeleton h-10 w-40 rounded-xl" />
              <div className="skeleton h-10 w-64 rounded-xl" />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden border border-[#EDE2E5]">
                  <div className="skeleton aspect-[3/4] w-full" />
                  <div className="p-3 sm:p-4 space-y-2">
                    <div className="skeleton h-2.5 w-16 rounded" />
                    <div className="skeleton h-4 w-4/5 rounded" />
                    <div className="skeleton h-4 w-2/3 rounded" />
                    <div className="skeleton h-5 w-24 rounded mt-2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export function StoreHomeSkeleton() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FCF9F7] text-[#22161A] overflow-x-hidden">
      <div className="border-b border-[#EDE2E5] bg-white">
        <div className="h-7 bg-[#24141B]" />
        <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-10 h-[70px] sm:h-[74px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="skeleton h-10 w-10 rounded-full" />
            <div className="skeleton h-5 w-36 rounded-md" />
          </div>
          <div className="hidden lg:flex items-center gap-6">
            <div className="skeleton h-3 w-14 rounded" />
            <div className="skeleton h-3 w-16 rounded" />
            <div className="skeleton h-3 w-20 rounded" />
          </div>
          <div className="flex items-center gap-2">
            <div className="skeleton h-9 w-32 sm:w-48 rounded-full" />
            <div className="skeleton h-9 w-20 rounded-full" />
          </div>
        </div>
      </div>
      <main className="flex-1">
        <section className="border-b border-[#EDE2E5] bg-gradient-to-br from-[#FCF9F7] via-[#FDF2F6] to-[#F7ECE6]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <div className="skeleton h-6 w-48 rounded-full" />
              <div className="skeleton h-12 w-full rounded-xl" />
              <div className="skeleton h-12 w-4/5 rounded-xl" />
              <div className="skeleton h-4 w-full rounded" />
              <div className="skeleton h-4 w-2/3 rounded" />
              <div className="flex gap-3 pt-2">
                <div className="skeleton h-12 w-44 rounded-full" />
                <div className="skeleton h-12 w-40 rounded-full" />
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="skeleton h-[280px] sm:h-[360px] lg:h-[400px] w-full rounded-3xl" />
            </div>
          </div>
        </section>
        <div className="h-9 bg-[#24141B]" />
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8">
          <div className="skeleton h-7 w-56 rounded-lg mb-5" />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-5">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="skeleton aspect-[4/5] w-full rounded-2xl" />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export function AdminPageSkeleton() {
  return (
    <div className="space-y-6 pb-12 animate-fade-in" aria-label="Loading">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="skeleton h-7 w-56 rounded-lg" />
          <div className="skeleton h-3 w-72 rounded" />
        </div>
        <div className="skeleton h-9 w-32 rounded-xl" />
      </div>
      <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden">
        <div className="p-4 sm:px-5 border-b border-slate-200/80 bg-[#FAF9FB] flex flex-wrap items-center justify-between gap-3">
          <div className="skeleton h-9 w-64 max-w-full rounded-full" />
          <div className="flex gap-2">
            <div className="skeleton h-9 w-24 rounded-xl" />
            <div className="skeleton h-9 w-32 rounded-xl" />
          </div>
        </div>
        <div className="p-4 sm:p-5 space-y-3">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="skeleton h-10 w-10 rounded-xl shrink-0" />
              <div className="skeleton h-4 flex-1 rounded" />
              <div className="skeleton h-4 w-24 rounded hidden sm:block" />
              <div className="skeleton h-6 w-20 rounded-full hidden md:block" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
