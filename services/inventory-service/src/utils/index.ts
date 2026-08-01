export type ApiResponse<T = unknown> = {
  success: boolean;
  message: string;
  code: string | null;
  details: T | null;
};

export const buildResponse = <T = unknown>({
  success,
  message,
  code = null,
  details = null,
}: ApiResponse<T>) => {
  return {
    success,
    message,
    code,
    details,
  };
};
