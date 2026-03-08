import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import NavBar from "@/components/NavBar";
import ArtworkGrid from "@/components/ArtworkGrid";
import UploadArtworkModal from "@/components/UploadArtworkModal";
import AvatarRenderer, { AvatarConfig, DEFAULT_AVATAR } from "@/components/AvatarRenderer";
import AvatarBuilder from "@/components/AvatarBuilder";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const MyPage = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [artworks, setArtworks] = useState<any[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [showAvatarEdit, setShowAvatarEdit] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);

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

  const avatarConfig: AvatarConfig = (profile as any)?.avatar_config || DEFAULT_AVATAR;

  const handleAvatarSave = async (config: AvatarConfig) => {
    if (!user) return;
    setSavingAvatar(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_config: config as any })
        .eq("user_id", user.id);
      if (error) throw error;
      await refreshProfile();
      toast.success("Avatar updated!");
      setShowAvatarEdit(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to update avatar");
    } finally {
      setSavingAvatar(false);
    }
  };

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
            <Plus size={22} className="text-foreground" />
          </button>
        </div>

        {/* Avatar + artworks layout */}
        <div className="flex flex-col items-center mb-10">
          <button
            onClick={() => setShowAvatarEdit(true)}
            className="relative group mb-6"
            title="Edit avatar"
          >
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt="Avatar" className="w-40 h-40 rounded-full object-cover" />
            ) : (
              <AvatarRenderer config={avatarConfig} size={160} />
            )}
            <div className="absolute inset-0 bg-black/30 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Pencil size={24} className="text-white" />
            </div>
          </button>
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
              tag: a.tag,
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

      {/* Avatar edit dialog */}
      <Dialog open={showAvatarEdit} onOpenChange={setShowAvatarEdit}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading">Edit Your Avatar</DialogTitle>
          </DialogHeader>
          <AvatarBuilder
            initialConfig={avatarConfig}
            onSave={handleAvatarSave}
            saving={savingAvatar}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default MyPage;
