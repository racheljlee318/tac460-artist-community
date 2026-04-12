import ArtworkCard from "./ArtworkCard";

interface Artwork {
  id: string;
  title: string;
  image_url: string;
  username?: string;
  niche?: string;
  avatar_config?: any;
  tags?: string[];
}

interface ArtworkGridProps {
  artworks: Artwork[];
  columns?: number;
}

const ArtworkGrid = ({ artworks, columns = 3 }: ArtworkGridProps) => {
  const gridCols =
    columns === 4
      ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
      : "grid-cols-2 sm:grid-cols-3";

  return (
    <div className={`grid ${gridCols} gap-4`}>
      {artworks.map((art) => (
        <ArtworkCard
          key={art.id}
          imageUrl={art.image_url}
          title={art.title}
          username={art.username}
          niche={art.niche}
          avatarConfig={art.avatar_config}
          tags={art.tags || []}
        />
      ))}
    </div>
  );
};

export default ArtworkGrid;