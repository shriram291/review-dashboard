'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { Toaster } from '@/components/ui/sonner';
import { Star, RefreshCw, ExternalLink, AlertCircle } from 'lucide-react';

interface Review {
  id: number;
  rating: number;
  title: string | null;
  body: string;
  author: string;
  review_date: string;
  source_url: string;
}

export default function Dashboard() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchReviews = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/reviews');
      if (!res.ok) throw new Error('Failed to fetch reviews');
      const data = await res.json();
      setReviews(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Could not load reviews';
      setError(message);
      toast.error(message);
    } finally {
      if (isInitial) setLoading(false);
    }
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/refresh', { method: 'POST' });
      const data = await res.json();
      
      if (!res.ok) {
        toast.error(`Refresh failed: ${data.errors?.[0] || 'Unknown error'}`);
      } else {
        if (data.failed_sources > 0) {
          toast.warning(`Partial success: Added ${data.newly_added} new reviews. ${data.failed_sources} sources failed.`);
        } else {
          toast.success(`Success! Added ${data.newly_added} new reviews.`);
        }
        await fetchReviews(); // Refetch to show new data
      }
    } catch {
      toast.error('Network error during refresh');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      if (isMounted) {
        await fetchReviews(true);
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, [fetchReviews]);

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">Review Dashboard</h1>
            <p className="text-slate-500 mt-1">Monitoring KardiaMobile product reviews from Amazon</p>
          </div>
          <Button 
            onClick={handleRefresh} 
            disabled={refreshing}
            className="w-full md:w-auto"
          >
            {refreshing ? (
              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            {refreshing ? 'Refreshing...' : 'Refresh Reviews'}
          </Button>
        </header>

        {error && (
          <div className="bg-destructive/10 text-destructive p-4 rounded-lg flex items-center gap-3">
            <AlertCircle className="h-5 w-5" />
            <p>{error}</p>
            <Button variant="ghost" size="sm" onClick={() => fetchReviews(true)} className="ml-auto">
              Retry
            </Button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="overflow-hidden">
                <CardHeader className="space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-6 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-2/3" />
                </CardContent>
              </Card>
            ))
          ) : reviews.length > 0 ? (
            reviews.map((review) => (
              <Card key={review.id} className="flex flex-col h-full hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-normal">
                      {new Date(review.review_date).toLocaleDateString()}
                    </Badge>
                  </div>
                  {review.title && (
                    <CardTitle className="text-lg line-clamp-1">{review.title}</CardTitle>
                  )}
                  <CardDescription className="text-xs font-medium text-slate-400">
                    By {review.author}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-4">
                    {review.body}
                  </p>
                </CardContent>
                <div className="px-6 pb-4 mt-auto">
                  <a 
                    href={review.source_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-[10px] text-blue-500 hover:underline flex items-center gap-1"
                  >
                    View Source <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </div>
              </Card>
            ))
          ) : (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="bg-slate-100 h-16 w-16 rounded-full flex items-center justify-center mx-auto">
                <AlertCircle className="h-8 w-8 text-slate-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-medium">No reviews found</h3>
                <p className="text-slate-500">Click the refresh button to pull the latest reviews.</p>
              </div>
            </div>
          )}
        </div>
      </div>
      <Toaster position="bottom-right" />
    </main>
  );
}
