"use client";

import { useState, useMemo } from "react";
import { SermonCard } from "@/components/sermon-card";
import { type Sermon } from "@/lib/sermons";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

/** Sermons rendered on first load, and after any search/filter change. */
const INITIAL_BATCH = 6;
/** Sermons revealed per "Load more" click. */
const BATCH_SIZE = 6;

interface SermonBrowserProps {
  initialSermons: Sermon[];
}

export function SermonBrowser({ initialSermons }: SermonBrowserProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(INITIAL_BATCH);

  // Reset pagination in the same event as the query change (no effect, no extra render).
  // Any future filter controls should reset visibleCount the same way.
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleCount(INITIAL_BATCH);
  };

  const filteredSermons = useMemo(() => {
    if (!searchQuery.trim()) return initialSermons;

    const lowerQuery = searchQuery.toLowerCase();
    return initialSermons.filter(
      (sermon) =>
        sermon.title.toLowerCase().includes(lowerQuery) ||
        sermon.speaker.toLowerCase().includes(lowerQuery) ||
        sermon.description.toLowerCase().includes(lowerQuery),
    );
  }, [searchQuery, initialSermons]);

  // Only the visible slice is mounted, so later SermonCard thumbnails aren't fetched until revealed.
  const visibleSermons = filteredSermons.slice(0, visibleCount);
  const totalCount = filteredSermons.length;
  const hasMore = visibleCount < totalCount;

  return (
    <div className="flex flex-col gap-8">
      {/* Search Bar */}
      <div className="relative max-w-xl mx-auto w-full">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <Search className="h-5 w-5 text-muted-foreground" />
        </div>
        <Input
          type="text"
          className="block w-full pl-11"
          placeholder="Search sermons by title, speaker, or description..."
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
        />
      </div>

      {/* Results */}
      {totalCount > 0 ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
            {visibleSermons.map((sermon) => (
              <SermonCard key={sermon.id} sermon={sermon} />
            ))}
          </div>

          {/* Count + Load more */}
          <div className="flex flex-col items-center gap-4 pt-4">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              Showing {visibleSermons.length} of {totalCount}{" "}
              {totalCount === 1 ? "sermon" : "sermons"}
            </p>
            {hasMore && (
              <Button
                size="lg"
                variant="black"
                onClick={() => setVisibleCount((count) => count + BATCH_SIZE)}
              >
                Load more
              </Button>
            )}
          </div>
        </>
      ) : (
        <div className="text-center py-20 px-5 text wrap-normal bg-gray-50 dark:bg-card rounded-2xl border border-gray-100 dark:border-border">
          <Search className="h-10 w-10 text-gray-300 dark:text-muted-foreground/50 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-foreground">
            No sermons found
          </h3>
          <p className="mt-1 text-gray-500 dark:text-muted-foreground">
            We could&apos;t find anything matching &quot;{searchQuery}&quot;.
            Try a different term.
          </p>
        </div>
      )}
    </div>
  );
}
