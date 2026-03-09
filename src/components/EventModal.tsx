import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Calendar, MapPin, Users, Star } from "lucide-react";
import { format } from "date-fns";
import { getNicheColor } from "@/lib/nicheColors";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import type { EventWithTags } from "@/hooks/useEvents";

interface EventModalProps {
  event: EventWithTags | null;
  open: boolean;
  onClose: () => void;
  onSave: (eventId: string, isSaved: boolean) => void;
  onRsvp: (eventId: string, isAttending: boolean) => void;
  isLoggedIn: boolean;
}

const EventModal = ({ event, open, onClose, onSave, onRsvp, isLoggedIn }: EventModalProps) => {
  if (!event) return null;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-[hsl(0,0%,11%)] border-[hsl(0,0%,20%)] text-[hsl(0,0%,90%)] max-w-lg p-0 overflow-hidden">
        {/* Image */}
        {event.image_url && (
          <div className="relative h-56 overflow-hidden">
            <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[hsl(0,0%,11%)] via-transparent to-transparent" />
          </div>
        )}

        <div className="p-6 space-y-4">
          <DialogHeader>
            <DialogTitle className="text-xl font-heading font-bold text-[hsl(0,0%,95%)]">
              {event.title}
            </DialogTitle>
            <DialogDescription className="sr-only">Event details for {event.title}</DialogDescription>
          </DialogHeader>

          {/* Tags */}
          <div className="flex flex-wrap gap-2">
            {event.tags.map((tag) => {
              const colors = getNicheColor(tag);
              return (
                <span key={tag} className={cn("px-2.5 py-1 rounded-full text-xs font-medium border", colors.bg, colors.text, colors.border)}>
                  {tag}
                </span>
              );
            })}
          </div>

          {/* Meta */}
          <div className="space-y-2 text-sm text-[hsl(0,0%,60%)]">
            <div className="flex items-center gap-2">
              <Calendar size={15} />
              {format(new Date(event.date), "EEEE, MMMM d, yyyy 'at' h:mm a")}
            </div>
            {event.location && (
              <div className="flex items-center gap-2">
                <MapPin size={15} />
                {event.location}
              </div>
            )}
            <div className="flex items-center gap-2">
              <Users size={15} />
              {event.attendee_count} attending
            </div>
          </div>

          {/* Description */}
          {event.description && (
            <p className="text-sm text-[hsl(0,0%,65%)] leading-relaxed">{event.description}</p>
          )}

          {/* Actions */}
          {isLoggedIn && (
            <div className="flex gap-3 pt-2">
              <button
                className={cn(
                  "flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200",
                  event.is_attending
                    ? "bg-[hsl(0,0%,20%)] text-[hsl(0,0%,60%)]"
                    : "bg-gradient-to-r from-purple-600 to-amber-500 text-white hover:shadow-lg hover:shadow-purple-500/25"
                )}
                onClick={() => onRsvp(event.id, !!event.is_attending)}
              >
                {event.is_attending ? "Cancel RSVP" : "RSVP"}
              </button>
              <button
                className={cn(
                  "px-4 py-2.5 rounded-xl text-sm font-medium border transition-all flex items-center gap-2",
                  event.is_saved
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                    : "bg-[hsl(0,0%,16%)] border-[hsl(0,0%,25%)] text-[hsl(0,0%,60%)] hover:border-[hsl(0,0%,35%)]"
                )}
                onClick={() => onSave(event.id, !!event.is_saved)}
              >
                <Star size={15} className={event.is_saved ? "fill-amber-400" : ""} />
                {event.is_saved ? "Saved" : "Save"}
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EventModal;
