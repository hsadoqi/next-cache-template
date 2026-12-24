const DetailSkeleton = () => {
  return (
    <div className="flex animate-pulse flex-col gap-4">
      <div className="bg-muted h-8 w-1/3 rounded"></div>
      <div className="bg-muted h-6 w-1/2 rounded"></div>
      <div className="bg-muted h-4 w-full rounded"></div>
      <div className="bg-muted h-4 w-full rounded"></div>
      <div className="bg-muted h-4 w-full rounded"></div>
    </div>
  )
}

export { DetailSkeleton }
