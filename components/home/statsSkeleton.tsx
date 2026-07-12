import { Card, CardContent, CardHeader } from "../ui/card";
import { Skeleton } from "../ui/skeleton";

export default function StatsSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-4 animate-pulse">
      {[1, 2].map((val) => (
        <Card key={val} className="shadow-sm border-muted">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="size-5 rounded-full" />
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-3 w-20" />
          </CardContent>
        </Card>
      ))}
      <Card className="shadow-sm border-muted md:col-span-2">
        <CardHeader className="pb-2">
          <Skeleton className="h-4 w-32" />
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {[1, 2, 3].map((val) => (
            <div key={val} className="flex flex-col gap-1.5">
              <div className="flex justify-between">
                <Skeleton className="h-3 w-28" />
                <Skeleton className="h-3 w-12" />
              </div>
              <Skeleton className="h-2 w-full" />
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="shadow-sm border-muted md:col-span-4">
        <CardHeader className="pb-2">
          <Skeleton className="h-4 w-36" />
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-5">
          {[1, 2, 3, 4, 5].map((val) => (
            <div
              key={val}
              className="flex items-center gap-3 md:flex-col md:items-start md:gap-2"
            >
              <Skeleton className="h-4 w-10" />
              <Skeleton className="h-2 w-24 md:w-full" />
              <Skeleton className="h-3 w-14" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
