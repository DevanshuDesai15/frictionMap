import { test } from 'node:test';
import assert from 'node:assert/strict';
import { submissionError } from '../lib/submission-error';
test('disabled guest sign-in is described as a service issue, not a connection issue', () => {
 assert.match(submissionError({code:'anonymous_provider_disabled'}), /guest sign-in is disabled/);
 assert.doesNotMatch(submissionError({code:'anonymous_provider_disabled'}), /check your connection/);
});
test('unknown errors do not expose backend details', () => {
 assert.doesNotMatch(submissionError({message:'private database details'}), /private database/);
 assert.match(submissionError(null), /draft is still here/);
});
