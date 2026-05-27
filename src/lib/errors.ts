export const generateErrorCodes = {
  missingApiKey: "missing_api_key",
  unauthorized: "unauthorized",
  insufficientCredits: "insufficient_credits",
  invalidForm: "invalid_form",
  openaiFailed: "openai_failed",
  storageFailed: "storage_failed",
  historyFailed: "history_failed",
} as const;

export type GenerateErrorCode = (typeof generateErrorCodes)[keyof typeof generateErrorCodes];
