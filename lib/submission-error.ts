export function submissionError(error: unknown): string {
 const code = error && typeof error === 'object' && 'code' in error ? error.code : '';
 if (code === 'anonymous_provider_disabled') return 'Publishing is temporarily unavailable because guest sign-in is disabled. Your draft is still here. Please try again after the service is restored.';
 if (code === 'over_request_rate_limit') return 'Too many sign-in attempts. Please wait a few minutes and try again. Your draft is still here.';
 return 'Your experience could not be published. Your draft is still here—please try again.';
}
