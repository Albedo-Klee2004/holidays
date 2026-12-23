import publishedConfig from "../content/published-config.js";

export const STORAGE_KEY = "winter-story-config-v1";

export const defaults = {
  ...publishedConfig,
  animations: { ...publishedConfig.animations }
};

const textFields = [
  "recipientName", "openingGreeting", "openingSubtitle", "messageOneHeading",
  "messageOneSubtitle", "messageOne", "messageTwoHeading", "messageTwoSubtitle",
  "messageTwo", "thankYouHeading", "thankYouSubtitle", "thankYouMessage",
  "finalMessage", "finalSubtitle", "imageOne", "imageTwo", "musicUrl"
];

export function normalizeConfig(candidate) {
  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
    return structuredCloneSafe(defaults);
  }
  const result = structuredCloneSafe(defaults);
  for (const key of textFields) {
    if (typeof candidate[key] === "string") {
      const value = candidate[key].trim();
      if (value || ["imageOne", "imageTwo", "musicUrl"].includes(key)) result[key] = value;
    }
  }
  if (candidate.animations && typeof candidate.animations === "object") {
    for (const key of ["snowfall", "parallax", "floating"]) {
      if (typeof candidate.animations[key] === "boolean") result.animations[key] = candidate.animations[key];
    }
  }
  return result;
}

function structuredCloneSafe(value) {
  return JSON.parse(JSON.stringify(value));
}

export function getConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? normalizeConfig(JSON.parse(saved)) : normalizeConfig(defaults);
  } catch (error) {
    console.warn("Saved winter story settings could not be loaded; using defaults.", error);
    return normalizeConfig(defaults);
  }
}

export function saveConfig(config) {
  const normalized = normalizeConfig(config);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
  return normalized;
}
