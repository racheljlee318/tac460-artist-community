import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import EventCard from "@/components/EventCard";
import type { EventWithTags } from "@/hooks/useEvents";

interface SavedEventsModalProps {
  open: boolean;
  onClose: () => void;
  events: EventWithTags[];
  onOpenEvent: (event: EventWithTags) => void;
  onSave: (eventId: string, isSaved: boolean) => void;
  onRsvp: (eventId: string, isAttending: boolean) => void;
  isLoggedIn: boolean;
}

const SavedEventsModal = ({ open, onClose, events, onOpenEvent, onSave, onRsvp, isLoggedIn }: SavedEventsModalProps) => {
  const saved = events.filter((e) => e.is_saved);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-[hsl(0,0%,11%)] border-[hsl(0,0%,20%)] text-[hsl(0,0%,90%)] max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg font-heading font-bold text-[hsl(0,0%,95%)]">
            Saved Events
          </DialogTitle>
          <DialogDescription className="text-sm text-[hsl(0,0%,50%)]">
            Events you've saved for later
          </DialogDescription>
        </DialogHeader>

        {saved.length === 0 ? (
          <div className="py-12 text-center text-[hsl(0,0%,45%)] text-sm">
            No saved events yet. Star events to save them here.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 pt-2">
            {saved.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onOpen={(e) => {
                  onClose();
                  setTimeout(() => onOpenEvent(e), 200);
                }}
                onSave={onSave}
                onRsvp={onRsvp}
                isLoggedIn={isLoggedIn}
              />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default SavedEventsModal;
