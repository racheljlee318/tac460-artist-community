import { Calendar, MapPin, Users, Star } from "lucide-react";
import { format } from "date-fns";
import { getNicheColor } from "@/lib/nicheColors";
import { cn } from "@/lib/utils";
import type { EventWithTags } from "@/hooks/useEvents";

interface EventCardProps {
  event: EventWithTags;
  onOpen: (event: EventWithTags) => void;
  onSave: (eventId: string, isSaved: boolean) => void;
  onRsvp: (eventId: string, isAttending: boolean) => void;
  isLoggedIn: boolean;
}

const EventCard = ({ event, onOpen, onSave, onRsvp, isLoggedIn }: EventCardProps) => {
  return (
    <div
      className="group bg-[hsl(0,0%,13%)] border border-[hsl(0,0%,20%)] rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-purple-500/5 hover:border-[hsl(0,0%,28%)]"
      onClick={() => onOpen(event)}
    >
      {/* Image */}
      <div className="relative h-44 overflow-hidden">
        {event.image_url ? (
          <img
            src={event.image_url}
            alt={event.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-purple-900/40 to-amber-900/40" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(0,0%,13%)] via-transparent to-transparent" />

        {/* Save button */}
        <button
          className="absolute top-3 right-3 p-1.5 rounded-full bg-black/40 backdrop-blur-sm border border-white/10 transition-all hover:bg-black/60"
          onClick={(e) => {
            e.stopPropagation();
            onSave(event.id, !!event.is_saved);
          }}
        >
          <Star
            size={16}
            className={cn(
              "transition-colors",
              event.is_saved ? "fill-amber-400 text-amber-400" : "text-white/70"
            )}
          />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {event.tags.map((tag) => {
            const colors = getNicheColor(tag);
            return (
              <span
                key={tag}
                className={cn(
                  "px-2 py-0.5 rounded-full text-[10px] font-medium border transition-all group-hover:shadow-sm",
                  colors.bg,
                  colors.text,
                  colors.border
                )}
              >
                {tag}
              </span>
            );
          })}
        </div>

        {/* Title */}
        <h3 className="text-[hsl(0,0%,92%)] font-heading font-semibold text-base leading-tight">
          {event.title}
        </h3>

        {/* Meta */}
        <div className="flex items-center gap-4 text-xs text-[hsl(0,0%,50%)]">
          <span className="flex items-center gap-1">
            <Calendar size={12} />
            {format(new Date(event.date), "MMM d, yyyy")}
          </span>
          {event.location && (
            <span className="flex items-center gap-1">
              <MapPin size={12} />
              {event.location}
            </span>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-1">
          <span className="flex items-center gap-1.5 text-xs text-[hsl(0,0%,50%)]">
            <Users size={13} />
            {event.attendee_count} attending
          </span>
          <button
            className={cn(
              "px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
              event.is_attending
                ? "bg-[hsl(0,0%,22%)] text-[hsl(0,0%,60%)]"
                : "bg-gradient-to-r from-purple-600 to-amber-500 text-white hover:shadow-lg hover:shadow-purple-500/20"
            )}
            onClick={(e) => {
              e.stopPropagation();
              if (isLoggedIn) onRsvp(event.id, !!event.is_attending);
            }}
          >
            {event.is_attending ? "Going ✓" : "RSVP"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
