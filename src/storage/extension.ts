const BIRTHDAY_KEY = "birthday";

const { chrome } = window;

export const getValue = (obs: (value: string | null) => void): (() => void) => {
  chrome.storage.sync.get([BIRTHDAY_KEY], (result) => {
    const newValue = result[BIRTHDAY_KEY];
    obs(typeof newValue === "string" ? newValue : null);
  });

  const cb = (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName: chrome.storage.AreaName,
  ): void => {
    if (areaName === "sync" && changes[BIRTHDAY_KEY]) {
      const { newValue } = changes[BIRTHDAY_KEY];
      obs(typeof newValue === "string" ? newValue : null);
    }
  };

  chrome.storage.onChanged.addListener(cb);
  return () => {
    chrome.storage.onChanged.removeListener(cb);
  };
};

export const setValue = (birthday: string | null): Promise<void> =>
  new Promise<void>((resolve, reject) => {
    const handleResult = () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    };

    if (birthday === null) {
      chrome.storage.sync.remove(BIRTHDAY_KEY, handleResult);
    } else {
      chrome.storage.sync.set({ [BIRTHDAY_KEY]: birthday }, handleResult);
    }
  });
