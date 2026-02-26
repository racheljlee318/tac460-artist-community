import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import NavBar from "@/components/NavBar";
import ArtworkGrid from "@/components/ArtworkGrid";
import UploadArtworkModal from "@/components/UploadArtworkModal";
import { Pencil, User } from "lucide-react";

const MyPage = () => {
  const { user, profile } = useAuth();
  const [artworks, setArtworks] = useState<any[]>([]);
  const [showUpload, setShowUpload] = useState(false);

  const fetchArtworks = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("artworks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setArtworks(data || []);
  };

  useEffect(() => {
    fetchArtworks();
  }, [user]);

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <div className="max-w-5xl mx-auto px-6 py-10 animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-heading font-bold">
            Welcome {profile?.username || profile?.name || ""},
          </h1>
          <button
            onClick={() => setShowUpload(true)}
            className="p-2 rounded-full hover:bg-secondary transition-colors"
            title="Upload artwork"
          >
            <Pencil size={22} className="text-foreground" />
          </button>
        </div>

        {/* Avatar + artworks layout */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-40 h-40 rounded-full bg-accent flex items-center justify-center mb-6">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Avatar" className="w-full h-full rounded-full object-cover" />
            ) : (
              <User size={64} className="text-muted-foreground" />
            )}
          </div>
          <p className="text-sm text-muted-foreground mb-8">
            {profile?.niche === "Other" ? profile?.niche_other : profile?.niche}
          </p>
        </div>

        {artworks.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">No artworks yet</p>
            <button
              onClick={() => setShowUpload(true)}
              className="text-sm underline text-foreground hover:text-muted-foreground"
            >
              Upload your first artwork
            </button>
          </div>
        ) : (
          <ArtworkGrid
            artworks={artworks.map((a) => ({
              id: a.id,
              title: a.title,
              image_url: a.image_url,
            }))}
            columns={3}
          />
        )}

        <div className="flex justify-center mt-10">
          <button
            onClick={() => window.location.href = "/explore"}
            className="bg-background border border-border rounded-full px-6 py-2 text-sm font-medium hover:bg-secondary transition-colors"
          >
            Explore other art and artists
          </button>
        </div>
      </div>

      <UploadArtworkModal
        open={showUpload}
        onClose={() => setShowUpload(false)}
        onUploaded={fetchArtworks}
      />
    </div>
  );
};

export default MyPage;
