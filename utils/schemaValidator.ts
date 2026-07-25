import Ajv, { ErrorObject } from 'ajv';
import addFormats from 'ajv-formats';

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

export interface SchemaValidationResult {
  valid: boolean;
  errors: ErrorObject[] | null | undefined;
}

/**
 * Validates `data` against a JSON Schema object.
 * Reused across posts/comments/users tests instead of duplicating
 * shape-checking logic in every spec file.
 */
export function validateAgainstSchema(schema: object, data: unknown): SchemaValidationResult {
  const validate = ajv.compile(schema);
  const valid = validate(data) as boolean;
  return { valid, errors: validate.errors };
}

/** Turns ajv errors into a single readable string for assertion messages. */
export function formatErrors(errors: ErrorObject[] | null | undefined): string {
  if (!errors || errors.length === 0) return 'No schema errors';
  return errors.map((e) => `${e.instancePath || '/'} ${e.message}`).join('; ');
}
