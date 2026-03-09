import ArtworkCard from "./ArtworkCard";

interface Artwork {
  id: string;
  title: string;
  image_url: string;
  username?: string;
  niche?: string;
  avatar_config?: any;
  tag?: string;
  isReposted?: boolean;
}

interface ArtworkGridProps {
  artworks: Artwork[];
  columns?: number;
  showRepostButton?: boolean;
  onRepostChange?: () => void;
}

const ArtworkGrid = ({
  artworks,
  columns = 3,
  showRepostButton = true,
  onRepostChange,
}: ArtworkGridProps) => {
  const gridCols = columns === 4
    ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
    : "grid-cols-2 sm:grid-cols-3";

  return (
    <div className={`grid ${gridCols} gap-4`}>
      {artworks.map((art) => (
        <ArtworkCard
          key={art.id}
          artworkId={art.id}
          imageUrl={art.image_url}
          title={art.title}
          username={art.username}
          niche={art.niche}
          avatarConfig={art.avatar_config}
          tag={art.tag}
          isReposted={art.isReposted}
          showRepostButton={showRepostButton}
          onRepostChange={onRepostChange}
        />
      ))}
    </div>
  );
};

export default ArtworkGrid;
