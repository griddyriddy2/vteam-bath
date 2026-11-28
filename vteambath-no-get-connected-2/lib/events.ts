export type EventGroup = "upcoming" | "ongoing" | "past";

export type TeamEvent = {
  id: string;
  title: string;
  description?: string;
  href?: string;
} & (
  | { start: string; end?: string; status?: never }
  | { status: "ongoing" | "past"; start?: never; end?: never }
);

export const events: TeamEvent[] = [
  { id: "santa-dash", title: "Santa Dash", status: "past" },
];

export function groupFor(event: TeamEvent, today: string): EventGroup {
  if (event.status) return event.status;
  if (today < event.start) return "upcoming";
  return today > (event.end ?? event.start) ? "past" : "ongoing";
}
