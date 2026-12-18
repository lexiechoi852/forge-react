export function formatCount(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

// The first word of a name, for greetings. Falls back when the name is missing or blank.
export function firstName(name: string | null | undefined, fallback = "there") {
  return name?.trim().split(/\s+/)[0] || fallback;
}
