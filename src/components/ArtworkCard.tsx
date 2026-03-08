import AvatarRenderer, { DEFAULT_AVATAR } from "./AvatarRenderer";

interface ArtworkCardProps {
  imageUrl: string;
  title: string;
  username?: string;
  niche?: string;
  avatarConfig?: any;
  tag?: string;
}

const ArtworkCard = ({ imageUrl, title, username, niche, avatarConfig, tag, }: ArtworkCardProps) => {
  return (
    <div className="group animate-fade-in">
      <div className="aspect-square bg-card rounded-sm overflow-hidden border border-border">
        <img
          src={imageUrl}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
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
