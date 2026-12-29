const romeClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Rome",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function getTripStatus(now, days, events) {
  const { year, month, day, hour, minute } = Object.fromEntries(
    romeClock.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  const today = `${year}-${month}-${day}`;
  const time = `${hour}:${minute}`;
  const focusDay = days.find((day) => day.date >= today) ?? days.at(-1);
  const scheduled = events
    .filter((event) => days.some((day) => day.date === event.date))
    .sort((a, b) =>
      a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime),
    );
  const next = scheduled.find(
    (event) => event.date > today ||
      (event.date === today && event.startTime >= time),
  );
  const latest = scheduled.findLast(
    (event) => event.date === today && event.startTime <= time,
  );
  const minutes = (value) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
  const remaining = next?.date === today ? minutes(next.startTime) - minutes(time) : null;

  return {
    today,
    focusDay,
    next,
    remaining,
    isPast: (event) => event.date < today ||
      (event.date === today && event.startTime < latest?.startTime),
  };
}

export function directionsUrl(place) {
  const destination = place.latitude != null && place.longitude != null
    ? `${place.latitude},${place.longitude}`
    : `${place.locationName} ${place.address || ""}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
}
