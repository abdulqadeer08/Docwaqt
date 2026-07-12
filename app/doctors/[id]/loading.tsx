export default function DoctorProfileLoading() {
  return (
    <div className="bg-gray-50 min-h-screen pb-12 animate-pulse">
      {/* Header Profile Section Skeleton */}
      <div className="bg-primary/5 border-b border-primary/10 pt-24 pb-12">
        <div className="container-custom max-w-4xl">
          <div className="flex flex-col md:flex-row gap-8 items-center md:items-start text-center md:text-left">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white shadow-xl bg-gray-200 flex-shrink-0 mx-auto md:mx-0"></div>
            <div className="flex-1 w-full flex flex-col items-center md:items-start space-y-4 pt-2">
              <div className="h-10 bg-gray-200 rounded w-2/3 md:w-1/2"></div>
              <div className="h-6 bg-gray-200 rounded w-1/3"></div>
              <div className="flex gap-4 w-full justify-center md:justify-start">
                <div className="h-4 bg-gray-200 rounded w-24"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
                <div className="h-4 bg-gray-200 rounded w-28"></div>
              </div>
              <div className="flex gap-2 w-full justify-center md:justify-start pt-2">
                <div className="h-6 bg-gray-200 rounded-full w-20"></div>
                <div className="h-6 bg-gray-200 rounded-full w-24"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom max-w-4xl mt-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Main Content: Schedules Skeleton */}
          <div className="md:col-span-2 space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
            
            {[...Array(2)].map((_, i) => (
              <div key={i} className="card p-6 bg-white border border-gray-100">
                <div className="flex justify-between mb-4">
                  <div className="space-y-2 w-2/3">
                    <div className="h-6 bg-gray-200 rounded w-full"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                  <div className="w-10 h-10 bg-gray-200 rounded-lg"></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-50">
                  {[...Array(4)].map((_, j) => (
                    <div key={j} className="h-12 bg-gray-100 rounded-lg"></div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Sidebar Skeleton */}
          <div className="space-y-6">
            <div className="card p-6 bg-white border border-gray-100 space-y-4">
              <div className="h-5 bg-gray-200 rounded w-1/2 border-b pb-2"></div>
              <div className="flex gap-2">
                <div className="h-8 bg-gray-200 rounded-full w-20"></div>
                <div className="h-8 bg-gray-200 rounded-full w-16"></div>
              </div>
            </div>

            <div className="card p-6 bg-white border border-gray-100 space-y-4">
              <div className="h-6 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-32 bg-gray-200 rounded w-full"></div>
              <div className="h-12 bg-gray-200 rounded w-full"></div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
