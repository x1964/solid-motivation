const BIRTHDAY_KEY = "birthday";

export const getLocalValue = (): string | null =>
  localStorage.getItem(BIRTHDAY_KEY);

export const setLocalValue = (birthday: string | null): void => {
  if (birthday === null) {
    localStorage.removeItem(BIRTHDAY_KEY);
  } else {
    localStorage.setItem(BIRTHDAY_KEY, birthday);
  }
};
