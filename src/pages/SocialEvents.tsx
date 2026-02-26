import NavBar from "@/components/NavBar";

const SocialEvents = () => (
  <div className="min-h-screen bg-background">
    <NavBar />
    <div className="flex items-center justify-center py-32">
      <div className="text-center animate-fade-in">
        <h1 className="text-3xl font-heading font-bold mb-4">Social Events</h1>
        <p className="text-muted-foreground">Coming soon</p>
      </div>
    </div>
  </div>
);

export default SocialEvents;
