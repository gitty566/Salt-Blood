// Calendar: 5 slots a day, a 24-day moon cycle (8 phases x 3 days), 365-day years.

export const SLOTS = ["Morning", "Afternoon", "Evening", "Night", "Late Night"];
export const SLOTS_PER_DAY = SLOTS.length;
export const MOON = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
export const MOON_DAYS = 3;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const MONTH_LEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const START = { year: 2026, dayOfYear: 258 }; // mid-September: the dark half of the year begins

export const isDay = (slot) => slot <= 1;
export const isNight = (slot) => slot >= 3;

/** absolute day index -> calendar */
export function calendar(day) {
  const abs = START.dayOfYear + day;
  const year = START.year + Math.floor(abs / 365);
  let doy = abs % 365;
  let month = 0;
  while (doy >= MONTH_LEN[month]) { doy -= MONTH_LEN[month]; month++; }
  return { year, month, date: doy + 1, dayOfYear: abs % 365, weekday: (day + 2) % 7 };
}

export function moonPhase(day, offset = 0) {
  const idx = Math.floor((((day + offset) % (MOON.length * MOON_DAYS)) + MOON.length * MOON_DAYS) % (MOON.length * MOON_DAYS) / MOON_DAYS);
  return { idx, name: MOON[idx], full: idx === 4, new: idx === 0 };
}

export function season(day) {
  const m = calendar(day).month;
  return m <= 1 || m === 11 ? "winter" : m <= 4 ? "spring" : m <= 7 ? "summer" : "autumn";
}

export function dateText(day, slot) {
  const c = calendar(day);
  return `${MONTHS[c.month]} ${c.date}, ${c.year}` + (slot == null ? "" : ` · ${SLOTS[slot]}`);
}

/** advance time by n slots; returns list of boundary events crossed in order */
export function advance(time, n = 1) {
  const crossed = [];
  for (let i = 0; i < n; i++) {
    time.slot++;
    crossed.push("slot");
    if (time.slot >= SLOTS_PER_DAY) {
      time.slot = 0;
      time.day++;
      crossed.push("day");
      if (time.day % 7 === 0) crossed.push("week");
      if (calendar(time.day).date === 1) crossed.push("month");
      if (calendar(time.day).dayOfYear === 0) crossed.push("year");
    }
  }
  return crossed;
}
