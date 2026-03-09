import { useState } from "react";
import { Repeat2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import AvatarRenderer, { DEFAULT_AVATAR } from "./AvatarRenderer";

interface ArtworkCardProps {
  artworkId: string;
  imageUrl: string;
  title: string;
  username?: string;
  niche?: string;
  avatarConfig?: any;
  tag?: string;
  isReposted?: boolean;
  showRepostButton?: boolean;
  onRepostChange?: () => void;
}

const ArtworkCard = ({
  artworkId,
  imageUrl,
  title,
  username,
  niche,
  avatarConfig,
  tag,
  isReposted = false,
  showRepostButton = true,
  onRepostChange,
}: ArtworkCardProps) => {
  const { user } = useAuth();
  const [reposted, setReposted] = useState(isReposted);
  const [loading, setLoading] = useState(false);

  const handleRepost = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!user) {
      toast.error("Please log in to repost");
      return;
    }

    setLoading(true);
    try {
      if (reposted) {
        const { error } = await supabase
          .from("reposts")
          .delete()
          .eq("user_id", user.id)
          .eq("artwork_id", artworkId);
        if (error) throw error;
        setReposted(false);
        toast.success("Repost removed");
      } else {
        const { error } = await supabase
          .from("reposts")
          .insert({ user_id: user.id, artwork_id: artworkId });
        if (error) throw error;
        setReposted(true);
        toast.success("Artwork reposted!");
      }
      onRepostChange?.();
    } catch (err: any) {
      toast.error(err.message || "Failed to update repost");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="group animate-fade-in">
      <div className="relative aspect-square bg-card rounded-sm overflow-hidden border border-border">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        {showRepostButton && user && (
          <button
            onClick={handleRepost}
            disabled={loading}
            className={`absolute bottom-2 right-2 p-2 rounded-full transition-all opacity-0 group-hover:opacity-100 ${
              reposted
                ? "bg-primary text-primary-foreground"
                : "bg-background/80 text-foreground hover:bg-primary hover:text-primary-foreground"
            }`}
            title={reposted ? "Remove repost" : "Repost"}
          >
            <Repeat2 size={18} />
          </button>
        )}
      </div>
      <div className="mt-2 space-y-0.5">
        <p className="text-sm font-medium text-foreground truncate">{title}</p>
        {username && (
          <div className="flex items-center gap-1.5">
            <AvatarRenderer config={avatarConfig || DEFAULT_AVATAR} size={18} />
            <p className="text-xs text-muted-foreground">@{username}</p>
          </div>
        )}
        {(niche || tag) && (
          <div className="flex flex-wrap gap-1 mt-1">
            {niche && (
              <span className="inline-block text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-sm">
                {niche}
              </span>
            )}
            {tag && (
              <span className="inline-block text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-sm">
                {tag}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ArtworkCard;
