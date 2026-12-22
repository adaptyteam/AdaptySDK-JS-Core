/**
 * The check of a custom elements slot set that JSON Schema cannot express:
 * handles are unique within the set. Unknown fields are ignored.
 * Runtime-safe (no schema engine); returns one message per problem.
 * @internal
 */
export function validateSlotSet(set: unknown, path = ''): string[] {
  const errors: string[] = [];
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

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function join(path: string, segment: string): string {
  return path ? `${path}/${segment}` : segment;
}
