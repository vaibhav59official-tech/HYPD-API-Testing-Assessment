import { test } from '@playwright/test';

/** Returns the ReqRes API key from the environment, or undefined if not set. */
export function getReqResApiKey(): string | undefined {
  const key = process.env.REQRES_API_KEY?.trim();
  return key || undefined;
}

/** Returns the ReqRes project id from the environment, if set. */
export function getReqResProjectId(): string | undefined {
  const projectId = process.env.REQRES_PROJECT_ID?.trim();
  return projectId || undefined;
}

/**
 * Skips the current test when REQRES_API_KEY is not set.
 * Use for authenticated positive-path tests that need a real project key.
 */
export function reqresApiKeyOrSkip(): string {
  const key = getReqResApiKey();
  test.skip(
    !key,
    'Set REQRES_API_KEY to run authenticated ReqRes tests. Get a free manage key at https://app.reqres.in',
  );
  return key!;
}
