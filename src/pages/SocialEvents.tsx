import { useState, useMemo, useCallback } from "react";
import NavBar from "@/components/NavBar";
import { Search, Star, Sparkles } from "lucide-react";
import NicheFilter from "@/components/NicheFilter";
import LocationFilter from "@/components/LocationFilter";
import EventCard from "@/components/EventCard";
import EventModal from "@/components/EventModal";
import SavedEventsModal from "@/components/SavedEventsModal";
import { useEvents, type EventWithTags } from "@/hooks/useEvents";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "@/hooks/use-toast";
import { clarity } from 'react-microsoft-clarity';

const projectId = "w120xygownId"

clarity.init(projectId);

const SocialEvents = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { eventsQuery, toggleSave, toggleRsvp } = useEvents();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedNiches, setSelectedNiches] = useState<string[]>([]);
  const [locationQuery, setLocationQuery] = useState("");
  const [selectedEvent, setSelectedEvent] = useState<EventWithTags | null>(null);
  const [showSaved, setShowSaved] = useState(false);

  const events = eventsQuery.data ?? [];

  const filtered = useMemo(() => {
    let result = events;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter((e) => e.title.toLowerCase().includes(q));
    }
    if (locationQuery) {
      const l = locationQuery.toLowerCase();
      result = result.filter((e) => e.location?.toLowerCase().includes(l));
    }
    if (selectedNiches.length > 0) {
      result = result.filter((e) => e.tags.some((t) => selectedNiches.includes(t)));
    }
    return result;
  }, [events, searchQuery, locationQuery, selectedNiches]);

  const requireAuth = useCallback(
    (fn: () => void) => {
      if (!user) {
        toast({ title: "Sign in required", description: "Please log in to interact with events." });
        navigate("/login");
        return;
      }
      fn();
    },
    [user, navigate]
  );

  const handleSave = (eventId: string, isSaved: boolean) =>
    requireAuth(() => toggleSave.mutate({ eventId, isSaved }));

  const handleRsvp = (eventId: string, isAttending: boolean) =>
    requireAuth(() => toggleRsvp.mutate({ eventId, isAttending }));

  const handleToggleNiche = (niche: string) =>
    setSelectedNiches((prev) =>
      prev.includes(niche) ? prev.filter((n) => n !== niche) : [...prev, niche]
    );

  // Keep selectedEvent in sync with latest data
  const currentEvent = useMemo(
    () => (selectedEvent ? events.find((e) => e.id === selectedEvent.id) ?? selectedEvent : null),
    [selectedEvent, events]
  );

  return (
    <div className="min-h-screen bg-[hsl(0,0%,8%)]">
      <NavBar />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-[hsl(0,0%,8%)] to-amber-900/20" />
        <div className="absolute top-10 left-1/4 w-72 h-72 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-56 h-56 bg-amber-500/10 rounded-full blur-3xl" />
        <div className="relative z-10 max-w-4xl mx-auto px-6 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-medium mb-6">
            <Sparkles size={13} />
            Discover & Collaborate
          </div>
          <h1 className="text-4xl md:text-5xl font-heading font-bold text-[hsl(0,0%,95%)] mb-4 leading-tight">
            Creative Events Near You
          </h1>
          <p className="text-[hsl(0,0%,55%)] max-w-lg mx-auto text-base">
            Find workshops, meetups, and networking events in your creative community.
          </p>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="max-w-6xl mx-auto px-6 -mt-4 relative z-20 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[hsl(0,0%,14%)] border border-[hsl(0,0%,22%)] flex-1 min-w-[200px] max-w-sm">
            <Search size={15} className="text-[hsl(0,0%,45%)] shrink-0" />
            <input
              className="bg-transparent text-sm text-[hsl(0,0%,85%)] placeholder:text-[hsl(0,0%,42%)] outline-none w-full"
              placeholder="Search events"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <LocationFilter value={locationQuery} onChange={setLocationQuery} />

          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[hsl(0,0%,14%)] border border-[hsl(0,0%,22%)] text-sm text-[hsl(0,0%,70%)] hover:border-amber-500/30 hover:text-amber-300 transition-all"
            onClick={() => {
              if (!user) {
                toast({ title: "Sign in required", description: "Please log in to view saved events." });
                navigate("/login");
                return;
              }
              setShowSaved(true);
            }}
          >
            <Star size={14} />
            Saved
          </button>
        </div>

        <NicheFilter selected={selectedNiches} onToggle={handleToggleNiche} />
      </section>

      {/* Event Feed */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        {eventsQuery.isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-[hsl(0,0%,13%)] rounded-2xl h-72 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-[hsl(0,0%,40%)]">
            <p className="text-lg font-heading">No events found</p>
            <p className="text-sm mt-1">Try adjusting your filters</p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onOpen={setSelectedEvent}
                onSave={handleSave}
                onRsvp={handleRsvp}
                isLoggedIn={!!user}
              />
            ))}
          </div>
        )}
      </section>

      {/* Modals */}
      <EventModal
        event={currentEvent}
        open={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        onSave={handleSave}
        onRsvp={handleRsvp}
        isLoggedIn={!!user}
      />

      <SavedEventsModal
        open={showSaved}
        onClose={() => setShowSaved(false)}
        events={events}
        onOpenEvent={setSelectedEvent}
        onSave={handleSave}
        onRsvp={handleRsvp}
        isLoggedIn={!!user}
      />
    </div>
  );
};

export default SocialEvents;
