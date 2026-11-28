import { Suspense } from "react";
import { connection } from "next/server";
import { events, groupFor, type TeamEvent } from "../../lib/events";

export const metadata = {
  title: "Opportunities & events",
  description: "Explore upcoming, ongoing and past volunteering events with V Team Bath.",
  alternates: { canonical: "/opportunities" },
};

const sections = [
  ["upcoming", "Upcoming events", "No upcoming events are listed yet."],
  ["ongoing", "Ongoing opportunities", "No ongoing opportunities are listed at the moment."],
  ["past", "Past events", "No past events are listed yet."],
] as const;

const displayDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

function EventDate({ value }: { value: string }) {
  return <time dateTime={value}>{displayDate.format(new Date(value + "T00:00:00Z"))}</time>;
}

function EventCard({ event }: { event: TeamEvent }) {
  const content = <>
    <h3 className="text-xl font-bold">{event.title}</h3>
    {event.start && <p className="mt-2 text-sm text-[#655955]">
      <EventDate value={event.start} />
      {event.end && event.end !== event.start && <> – <EventDate value={event.end} /></>}
    </p>}
    {event.description && <p className="mt-3 text-[#655955]">{event.description}</p>}
  </>;
  const card = "block rounded-3xl border border-[#F2E1D9] bg-[#FFF8F3] p-6";
  return event.href
    ? <a className={card + " hover:border-[#BC4949] focus-visible:outline-[#BC4949]"} href={event.href}>{content}</a>
    : <article className={card}>{content}</article>;
}

async function EventGroups() {
  await connection();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
  return sections.map(([group, heading, empty]) => {
    const entries = events.filter(event => groupFor(event, today) === group);
    return <section key={group} aria-labelledby={group}>
      <h2 id={group} className="mb-4 text-3xl font-bold">{heading}</h2>
      {entries.length ? <ul className="grid gap-4 md:grid-cols-2">
        {entries.map(event => <li key={event.id}><EventCard event={event} /></li>)}
      </ul> : <p className="text-[#655955]">{empty}</p>}
    </section>;
  });
}

export default function Opportunities() {
  return <main className="min-h-screen bg-[#FFFDFB] text-[#252525]">
    <header className="bg-[#FCE9DC] px-6 py-16 md:py-24">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-5xl font-extrabold tracking-tight md:text-7xl">Opportunities <span className="text-[#B94141]">&amp; events</span></h1>
        <p className="mt-5 text-lg text-[#594F4B]">Find ways to volunteer and look back at past V Team events.</p>
      </div>
    </header>
    <div className="mx-auto max-w-5xl space-y-12 px-6 py-14">
      <Suspense fallback={<p>Loading events…</p>}><EventGroups /></Suspense>
    </div>
  </main>;
}
