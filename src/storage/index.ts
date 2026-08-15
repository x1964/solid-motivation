import { Temporal } from "temporal-polyfill";
import { createEffect, createRoot, createSignal } from "solid-js";
import { getLocalValue, setLocalValue } from "./browser";

const cloudStorage = window?.chrome?.storage ? import("./extension") : null;

type BirthDay = Temporal.PlainDate | null;

const mapToBirthDay = (birthdayString: string | null): BirthDay =>
  birthdayString === null ? null : Temporal.PlainDate.from(birthdayString);

const mapFromBirthDay = (birthday: BirthDay): string | null =>
  birthday === null ? null : birthday.toJSON();

// ---------------------------------------------------------------------------
// Birthday (synced between localStorage and chrome.storage.sync when available)
// ---------------------------------------------------------------------------

// eslint-disable-next-line import/no-unused-modules -- workaround for https://github.com/import-js/eslint-plugin-import/pull/2038
export const [getBirthDay, setBirthDay] = createSignal<BirthDay>(
  mapToBirthDay(getLocalValue()),
);

createRoot(() => {
  let initialRender = true;
  createEffect(() => {
    const value = getBirthDay();
    if (initialRender) {
      initialRender = false;
      return;
    }
    const birthdayString = mapFromBirthDay(value);
    setLocalValue(birthdayString);
    cloudStorage?.then(({ setValue }) => setValue(birthdayString));
  });
});

cloudStorage?.then(({ getValue }) => {
  getValue((birthdayString) => {
    const currentBirthDayString = mapFromBirthDay(getBirthDay());
    if (birthdayString !== currentBirthDayString) {
      setBirthDay(mapToBirthDay(birthdayString));
    }
  });
});

// ---------------------------------------------------------------------------
// Install date (used to gate the "rate us" prompt)
// ---------------------------------------------------------------------------

let installDate: Temporal.Instant = (() => {
  const stored = localStorage.getItem("install_date");
  if (stored) {
    return Temporal.Instant.from(stored);
  }
  const now = Temporal.Now.instant();
  window?.chrome?.storage?.sync?.set({ install_date: now.toString() });
  localStorage.setItem("install_date", now.toString());
  return now;
})();

window?.chrome?.storage?.sync?.get(["install_date"], (result) => {
  const date = result.install_date as string | undefined;
  if (date) {
    installDate = Temporal.Instant.from(date);
  } else {
    window?.chrome?.storage?.sync?.set({ install_date: installDate.toString() });
  }
});

// ---------------------------------------------------------------------------
// "Rate us" dismissal state
// ---------------------------------------------------------------------------

let appReviewed = localStorage.getItem("app_reviewed") === "true";

window?.chrome?.storage?.sync?.get(["app_reviewed"], (result) => {
  const cloudAppReviewed = Boolean(result.app_reviewed);
  if (cloudAppReviewed && !appReviewed) {
    appReviewed = true;
    localStorage.setItem("app_reviewed", "true");
  } else if (!cloudAppReviewed && appReviewed) {
    window?.chrome?.storage?.sync?.set({ app_reviewed: true });
  }
});

const MS_PER_MONTH = 1000 * 60 * 60 * 24 * 30;

export const showRateApp = (): boolean => {
  if (appReviewed) {
    return false;
  }
  const msSinceInstall =
    Temporal.Now.instant().epochMilliseconds - installDate.epochMilliseconds;
  return msSinceInstall / MS_PER_MONTH >= 3;
};

export const setAppReviewed = (): void => {
  appReviewed = true;
  localStorage.setItem("app_reviewed", "true");
  window?.chrome?.storage?.sync?.set({ app_reviewed: true });
};
