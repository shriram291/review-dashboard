import { Card, CardContent, CardHeader } from "../ui/card";
import { Skeleton } from "../ui/skeleton";

export default function ReviewsListSkeleton() {
  return (
    <div className="flex flex-col gap-6 animate-pulse">
      {/* Filters Skeleton */}
      <Card className="shadow-sm border-muted">
        <CardContent className="pt-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Skeleton className="h-9 w-full md:max-w-md" />
          <div className="flex flex-wrap gap-3">
            <Skeleton className="h-9 w-45" />
            <Skeleton className="h-9 w-27.5" />
            <Skeleton className="h-9 w-37.5" />
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Skeleton className="h-6 w-36" />
      </div>

      <div className="flex flex-col gap-4">
        {[1, 2, 3].map((val) => (
          <Card key={val} className="shadow-sm border-muted">
            <CardHeader className="pb-3 flex flex-col md:flex-row md:items-start md:justify-between gap-2">
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <Skeleton
                        key={starVal}
                        className="size-3.5 rounded-full"
                      />
                    ))}
                  </div>
                  <Skeleton className="h-3.5 w-10" />
                  <Skeleton className="h-5 w-16" />
                </div>
                <Skeleton className="h-5 w-72" />
                <Skeleton className="h-3.5 w-48" />
              </div>
              <div className="flex flex-col items-start md:items-end gap-1">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3 w-28" />
              </div>
            </CardHeader>
            <CardContent className="pb-4 flex flex-col gap-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-4/5" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
