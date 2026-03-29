import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import NavBar from "@/components/NavBar";
import ArtworkGrid from "@/components/ArtworkGrid";
import UploadArtworkModal from "@/components/UploadArtworkModal";
import AvatarRenderer, { AvatarConfig, DEFAULT_AVATAR } from "@/components/AvatarRenderer";
import AvatarBuilder from "@/components/AvatarBuilder";
import WordCountTextarea from "@/components/WordCountTextarea";
import { Pencil, Plus, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { clarity } from 'react-microsoft-clarity';

const projectId = "w120xygownId"

clarity.init(projectId);

const MyPage = () => {
  const { user, profile, refreshProfile } = useAuth();
  const [artworks, setArtworks] = useState<any[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [showAvatarEdit, setShowAvatarEdit] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [editingBio, setEditingBio] = useState(false);
  const [bioText, setBioText] = useState("");
  const [savingBio, setSavingBio] = useState(false);

  const [repostedArtworks, setRepostedArtworks] = useState<any[]>([]);

  const fetchArtworks = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("artworks")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setArtworks(data || []);
  };

  const fetchRepostedArtworks = async () => {
    if (!user) return;
    // Get user's reposts
    const { data: repostsData } = await supabase
      .from("reposts")
      .select("artwork_id")
      .eq("user_id", user.id);

    if (!repostsData || repostsData.length === 0) {
      setRepostedArtworks([]);
      return;
    }

    const artworkIds = repostsData.map((r: any) => r.artwork_id);

    // Fetch the actual artworks
    const { data: artData } = await supabase
      .from("artworks")
      .select("*")
      .in("id", artworkIds);

    // Fetch profiles for usernames
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("user_id, username, niche, niche_other, avatar_config");

    const profileMap = new Map((profilesData || []).map((p: any) => [p.user_id, p]));

    const results = (artData || []).map((a: any) => {
      const p = profileMap.get(a.user_id);
      return {
        id: a.id,
        title: a.title,
        image_url: a.image_url,
        username: p?.username || "",
        niche: p?.niche === "Other" ? p?.niche_other : p?.niche,
        avatar_config: p?.avatar_config || null,
        tag: a.tag || "",
        isReposted: true,
      };
    });

    setRepostedArtworks(results);
  };

  useEffect(() => {
    fetchArtworks();
    fetchRepostedArtworks();
  }, [user]);

  useEffect(() => {
    if (profile) setBioText(profile.bio || "");
  }, [profile]);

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

  const handleBioSave = async () => {
    if (!user) return;
    setSavingBio(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ bio: bioText.trim() || null } as any)
        .eq("user_id", user.id);
      if (error) throw error;
      await refreshProfile();
      toast.success("Bio updated!");
      setEditingBio(false);
    } catch (err: any) {
      toast.error(err.message || "Failed to update bio");
    } finally {
      setSavingBio(false);
    }
  };

  const handleTagSave = async (artworkId: string, tag: string) => {
    try {
      const { error } = await supabase
        .from("artworks")
        .update({ tag: tag.trim() || null })
        .eq("id", artworkId);
      if (error) throw error;
      toast.success("Tag updated!");
      fetchArtworks();
    } catch (err: any) {
      toast.error(err.message || "Failed to update tag");
    }
  };

  const handleCaptionSave = async (artworkId: string, caption: string) => {
    try {
      const { error } = await supabase
        .from("artworks")
        .update({ caption: caption.trim() || null })
        .eq("id", artworkId);
      if (error) throw error;
      toast.success("Caption updated!");
      fetchArtworks();
    } catch (err: any) {
      toast.error(err.message || "Failed to update caption");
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

        {/* Avatar + bio layout */}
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
          <p className="text-sm text-muted-foreground mb-4">
            {profile?.niche === "Other" ? profile?.niche_other : profile?.niche}
          </p>

          {/* Bio section */}
          <div className="w-full max-w-lg">
            {editingBio ? (
              <div className="space-y-2">
                <WordCountTextarea
                  value={bioText}
                  onChange={setBioText}
                  maxWords={250}
                  placeholder="Tell us about yourself..."
                  rows={4}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingBio(false);
                      setBioText(profile?.bio || "");
                    }}
                    disabled={savingBio}
                  >
                    <X size={16} className="mr-1" /> Cancel
                  </Button>
                  <Button size="sm" onClick={handleBioSave} disabled={savingBio}>
                    <Check size={16} className="mr-1" /> {savingBio ? "Saving..." : "Save"}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center">
                {profile?.bio ? (
                  <p className="text-sm text-foreground whitespace-pre-wrap">{profile.bio}</p>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No bio added yet.</p>
                )}
                <button
                  onClick={() => setEditingBio(true)}
                  className="mt-2 text-xs text-muted-foreground hover:text-foreground underline transition-colors"
                >
                  {profile?.bio ? "Edit Bio" : "Add Bio"}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* My Artworks Section */}
        <h2 className="text-xl font-heading font-semibold mb-4">My Artworks</h2>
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
              caption: a.caption,
            }))}
            columns={3}
            showRepostButton={false}
          />
        )}

        {/* Reposted Artworks Section */}
        {repostedArtworks.length > 0 && (
          <>
            <h2 className="text-xl font-heading font-semibold mt-12 mb-4">Reposted Artworks</h2>
            <ArtworkGrid
              artworks={repostedArtworks}
              columns={3}
              onRepostChange={fetchRepostedArtworks}
            />
          </>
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
