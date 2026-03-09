import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "@/hooks/use-toast";

export interface EventWithTags {
  id: string;
  title: string;
  description: string | null;
  date: string;
  location: string | null;
  image_url: string | null;
  attendee_count: number;
  created_by: string;
  created_at: string;
  tags: string[];
  is_saved?: boolean;
  is_attending?: boolean;
}

export function useEvents() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const eventsQuery = useQuery({
    queryKey: ["events", user?.id],
    queryFn: async (): Promise<EventWithTags[]> => {
      const { data: events, error } = await (supabase as any)
        .from("events")
        .select("*")
        .order("date", { ascending: true });
      if (error) throw error;

      const { data: tags } = await (supabase as any).from("event_tags").select("*");

      let savedIds: Set<string> = new Set();
      let attendingIds: Set<string> = new Set();

      if (user) {
        const { data: saved } = await (supabase as any)
          .from("saved_events")
          .select("event_id")
          .eq("user_id", user.id);
        savedIds = new Set((saved ?? []).map((s: any) => s.event_id));

        const { data: attending } = await (supabase as any)
          .from("event_attendees")
          .select("event_id")
          .eq("user_id", user.id);
        attendingIds = new Set((attending ?? []).map((a: any) => a.event_id));
      }

      const tagMap = new Map<string, string[]>();
      (tags ?? []).forEach((t: any) => {
        const arr = tagMap.get(t.event_id) ?? [];
        arr.push(t.tag_name);
        tagMap.set(t.event_id, arr);
      });

      return (events ?? []).map((e: any) => ({
        ...e,
        tags: tagMap.get(e.id) ?? [],
        is_saved: savedIds.has(e.id),
        is_attending: attendingIds.has(e.id),
      }));
    },
  });

  const toggleSave = useMutation({
    mutationFn: async ({ eventId, isSaved }: { eventId: string; isSaved: boolean }) => {
      if (!user) throw new Error("Must be logged in");
      if (isSaved) {
        const { error } = await (supabase as any)
          .from("saved_events")
          .delete()
          .eq("user_id", user.id)
          .eq("event_id", eventId);
        if (error) throw error;
      } else {
        const { error } = await (supabase as any)
          .from("saved_events")
          .insert({ user_id: user.id, event_id: eventId });
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["events"] }),
    onError: () => toast({ title: "Error", description: "Failed to update saved status", variant: "destructive" }),
  });

  const toggleRsvp = useMutation({
    mutationFn: async ({ eventId, isAttending }: { eventId: string; isAttending: boolean }) => {
      if (!user) throw new Error("Must be logged in");
      if (isAttending) {
        const { error } = await (supabase as any)
          .from("event_attendees")
          .delete()
          .eq("user_id", user.id)
          .eq("event_id", eventId);
        if (error) throw error;
      } else {
        const { error } = await (supabase as any)
          .from("event_attendees")
          .insert({ user_id: user.id, event_id: eventId });
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["events"] }),
    onError: () => toast({ title: "Error", description: "Failed to update RSVP", variant: "destructive" }),
  });

  return { eventsQuery, toggleSave, toggleRsvp };
}
