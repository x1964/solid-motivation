import { Temporal } from "temporal-polyfill";

export const calculateAge = (
  birthDay: Temporal.PlainDate,
  now: Temporal.ZonedDateTime,
): number => {
  const midnightInstant = birthDay.toZonedDateTime(now.getTimeZone());
  return now.since(midnightInstant).total({
    unit: "years",
    relativeTo: midnightInstant,
  });
};

export const calculateAgeLocal = (birthDay: Temporal.PlainDate): number => {
  const localTime = Temporal.Now.zonedDateTime("gregory");
  return calculateAge(birthDay.withCalendar("gregory"), localTime);
};
