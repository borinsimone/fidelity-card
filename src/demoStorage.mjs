import {
  createDemo,
  isValidState,
  upgradeState,
  STORAGE_KEY,
} from "./model.mjs";

// Invalid saves stay intact until the presenter explicitly resets the demo.
export function loadDemo(storage = undefined) {
  let raw = "";
  try {
    raw = (storage ?? globalThis.localStorage).getItem(STORAGE_KEY) || "";
    if (!raw) return { state: createDemo(), damaged: false, raw };
    const parsed = JSON.parse(raw);
    if (!isValidState(parsed))
      return { state: createDemo(), damaged: true, raw };
    return { state: upgradeState(parsed), damaged: false, raw: "" };
  } catch {
    return { state: createDemo(), damaged: !!raw, raw };
  }
}
