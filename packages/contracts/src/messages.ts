export const typeErrors = (required: string, invalidType: string) => ({
  error: (issue: { input?: unknown }) => (issue.input === undefined ? required : invalidType),
});
