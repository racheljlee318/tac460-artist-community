import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import NavBar from "@/components/NavBar";
import ArtworkGrid from "@/components/ArtworkGrid";
import { Search, Calendar as CalendarIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { DateRange } from "react-day-picker";
import { format } from "date-fns";

const NICHES = [
  "All",
  "Fine Art Artist",
  "Graphic Designer",
  "Performing Artist",
  "Car Designer",
  "Other",
];

const Explore = () => {
  const [artworks, setArtworks] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [niche, setNiche] = useState("All");
  const [loading, setLoading] = useState(true);
  const [tag, setTag] = useState("All");
  const [promptRange, setPromptRange] = useState<DateRange | undefined>();

  const fetchArtworks = async () => {
    setLoading(true);

    const { data: artData } = await supabase
      .from("artworks")
      .select("*")
      .order("created_at", { ascending: false });

    const { data: profilesData } = await supabase
      .from("profiles")
      .select("user_id, username, niche, niche_other, avatar_config");

    const profileMap = new Map((profilesData || []).map((p: any) => [p.user_id, p]));

    let results = (artData || []).map((a: any) => {
      const p = profileMap.get(a.user_id);

      return {
        id: a.id,
        title: a.title,
        image_url: a.image_url,
        username: p?.username || "",
        niche: p?.niche === "Other" ? p?.niche_other : p?.niche,
        raw_niche: p?.niche,
        avatar_config: p?.avatar_config || null,
        tags: a.tags || [],
        created_at: a.created_at,
      };
    });

    if (search.trim()) {
      const q = search.toLowerCase();
      results = results.filter(
        (r: any) =>
          r.title.toLowerCase().includes(q) ||
          r.username.toLowerCase().includes(q) ||
          r.tags.some((t: string) => t.toLowerCase().includes(q))
      );
    }

    if (niche !== "All") {
      results = results.filter((r: any) => r.raw_niche === niche);
    }

    if (tag !== "All") {
      results = results.filter((r: any) => r.tags.includes(tag));
    }

    if (tag === "Prompt of the day" && promptRange?.from) {
      results = results.filter((r: any) => {
        if (!r.tags.includes("Prompt of the day")) return false;

        const uploadedDate = new Date(r.created_at);
        uploadedDate.setHours(0, 0, 0, 0);

        const from = new Date(promptRange.from as Date);
        from.setHours(0, 0, 0, 0);

        const to = promptRange.to ? new Date(promptRange.to) : new Date(promptRange.from as Date);
        to.setHours(23, 59, 59, 999);

        return uploadedDate >= from && uploadedDate <= to;
      });
    }

    setArtworks(results);
    setLoading(false);
  };

  useEffect(() => {
    fetchArtworks();
  }, [search, niche, tag, promptRange]);

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <div className="max-w-6xl mx-auto px-6 py-8 animate-fade-in">
        <div className="flex items-center gap-3 mb-6">
          <Search size={24} className="text-foreground shrink-0" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search artworks, artists, or tags..."
            className="bg-background border border-border h-11 text-base"
          />
        </div>

        <div className="flex gap-8">
          <div className="flex-1">
            <h1 className="text-3xl font-heading font-extrabold mb-6">
              Discover new creatives!
            </h1>

            <div className="flex flex-wrap gap-2 mb-4">
              {NICHES.map((n) => (
                <button
                  key={n}
                  onClick={() => setNiche(n)}
                  className={`px-4 py-1.5 rounded-full text-sm transition-colors ${
                    niche === n
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary text-secondary-foreground hover:bg-accent"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>

            {loading ? (
              <p className="text-muted-foreground text-center py-16">Loading...</p>
            ) : artworks.length === 0 ? (
              <p className="text-muted-foreground text-center py-16">No artworks found</p>
            ) : (
              <ArtworkGrid artworks={artworks} columns={4} />
            )}
          </div>

          <div className="hidden lg:flex flex-col gap-4 w-52 shrink-0">
            <div className="bg-card border border-border rounded-md p-6 h-36 flex items-center justify-center">
              <span className="text-sm text-muted-foreground">My events</span>
            </div>

            <div className="bg-card border rounded-md p-4">
              <p className="text-sm font-medium text-foreground">Prompt of the day</p>
              <p className="mt-3 px-3 py-2 rounded-md bg-white border text-m text-center text-indigo-500">
                Draw something that makes you feel at peace
              </p>

              <button
                onClick={() => {
                  const nextTag = tag === "Prompt of the day" ? "All" : "Prompt of the day";
                  setTag(nextTag);

                  if (nextTag === "All") {
                    setPromptRange(undefined);
                  }
                }}
                className={`mt-3 w-full px-3 py-2 rounded-md text-sm transition-colors ${
                  tag === "Prompt of the day"
                    ? "bg-purple-200 border border-purple-300"
                    : "bg-gray-200 hover:bg-purple-200"
                }`}
              >
                {tag === "Prompt of the day"
                  ? "Show all artworks"
                  : "View prompt artworks"}
              </button>

              {tag === "Prompt of the day" && (
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground mb-1">Upload date range</p>
                  <Popover>
                    
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal whitespace-normal h-auto min-h-10"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                      {promptRange?.from ? (
                        promptRange.to ? (
                          <>
                            {format(promptRange.from, "M/d/yy")} -{" "}
                            {format(promptRange.to, "M/d/yy")}
                          </>
                        ) : (
                          format(promptRange.from, "M/d/yy")
                        )
                      ) : (
                        <span>Pick dates</span>
                      )}
                    </Button>
                  </PopoverTrigger>

                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="range"
                        selected={promptRange}
                        onSelect={setPromptRange}
                        numberOfMonths={2}
                        className="rounded-md border"
                      />
                    </PopoverContent>
                  </Popover>

                  {promptRange && (
                    <button
                      onClick={() => setPromptRange(undefined)}
                      className="mt-2 text-xs text-muted-foreground underline"
                    >
                      Clear date range
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Explore;
