/**
 * Checks of a custom elements slot set that JSON Schema cannot express:
 * handles unique within the set, every number finite.
 * Runtime-safe (no schema engine); returns one message per problem.
 * @internal
 */
export function validateSlotSet(set: unknown, path = ''): string[] {
  const errors: string[] = [];
  collectNonFinite(set, path, errors);

  const slots = isObject(set) ? set['slots'] : undefined;
  if (Array.isArray(slots)) {
    const seen = new Set<string>();
    slots.forEach((slot: unknown, index) => {
      const handle = isObject(slot) ? slot['handle'] : undefined;
      if (typeof handle !== 'string') return;
      if (seen.has(handle)) {
        errors.push(
          `${join(path, `slots/${index}/handle`)}: duplicate handle "${handle}" (handles are unique within a set)`,
        );
      }
      seen.add(handle);
    });
  }
  return errors;
}

function collectNonFinite(value: unknown, path: string, errors: string[]) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) {
      errors.push(`${path || '/'} must be a finite number`);
    }
  } else if (Array.isArray(value)) {
    value.forEach((item: unknown, index) =>
      collectNonFinite(item, join(path, String(index)), errors),
    );
  } else if (isObject(value)) {
    for (const [key, item] of Object.entries(value)) {
      collectNonFinite(item, join(path, key), errors);
    }
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function join(path: string, segment: string): string {
  return path ? `${path}/${segment}` : segment;
}
