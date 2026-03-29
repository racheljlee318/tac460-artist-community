import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import NavBar from "@/components/NavBar";
import ArtworkGrid from "@/components/ArtworkGrid";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { clarity } from 'react-microsoft-clarity';

const projectId = "w120xygownId"

clarity.init(projectId);

const NICHES = [
  "All",
  "Fine Art Artist",
  "Graphic Designer",
  "Performing Artist",
  "Car Designer",
  "Other",
];

const TAGS = [
  "All",
  "Prompt of the day",
  "Illustration",
  "Painting",
  "Character Design",
  "Concept Art",
  "Photography",
  "Graphic Design",
  "Other",
];

const Explore = () => {
  const { user } = useAuth();
  const [artworks, setArtworks] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [niche, setNiche] = useState("All");
  const [loading, setLoading] = useState(true);
  const [tag, setTag] = useState("All");

  const fetchArtworks = async () => {
    setLoading(true);
    const { data: artData } = await supabase
      .from("artworks")
      .select("*")
      .order("created_at", { ascending: false });

    const { data: profilesData } = await supabase.from("profiles").select("user_id, username, niche, niche_other, avatar_config");

    // Fetch user's reposts if logged in
    let userReposts: Set<string> = new Set();
    if (user) {
      const { data: repostsData } = await supabase
        .from("reposts")
        .select("artwork_id")
        .eq("user_id", user.id);
      userReposts = new Set((repostsData || []).map((r: any) => r.artwork_id));
    }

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
        tag: a.tag || "",
        isReposted: userReposts.has(a.id),
      };
    });

    // Client-side filter
    if (search.trim()) {
      const q = search.toLowerCase();
      results = results.filter(
        (r: any) =>
          r.title.toLowerCase().includes(q) ||
          r.username.toLowerCase().includes(q) ||
          r.tag.toLowerCase().includes(q)
      );
    }
    if (niche !== "All") {
      results = results.filter((r: any) => r.raw_niche === niche);
    }

    if (tag !== "All") {
      results = results.filter((r: any) => r.tag === tag);
    }

    setArtworks(results);
    setLoading(false);
  };

  useEffect(() => {
    fetchArtworks();
  }, [search, niche, tag, user]);

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <div className="max-w-6xl mx-auto px-6 py-8 animate-fade-in">
        {/* Search bar */}
        <div className="flex items-center gap-3 mb-6">
          <Search size={24} className="text-foreground shrink-0" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search artworks, artists, or tags..."
            className="bg-background border border-border h-11 text-base"
          />
        </div>

        {/* Content area */}
        <div className="flex gap-8">
          <div className="flex-1">
            <h1 className="text-3xl font-heading font-extrabold mb-6">
              Discover new creatives!
            </h1>

            {/* Niche filter */}
            <div className="flex flex-wrap gap-2 mb-8">
              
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
              <ArtworkGrid artworks={artworks} columns={4} onRepostChange={fetchArtworks} />
            )}
          </div>

          {/* Sidebar cards */}
          <div className="hidden lg:flex flex-col gap-4 w-52 shrink-0">
            <div className="bg-card border border-border rounded-md p-6 h-36 flex items-center justify-center">
              <span className="text-sm text-muted-foreground">My events</span>
            </div>

            <div className="bg-card border border-border rounded-md p-4">
              <p className="text-sm font-medium text-foreground">Prompt of the day</p>
              <p className="text-xs text-muted-foreground mt-2">
                "Draw something that makes you feel at peace"
              </p>

              <button
                onClick={() => setTag(tag === "Prompt of the day" ? "All" : "Prompt of the day")}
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
          </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Explore;
