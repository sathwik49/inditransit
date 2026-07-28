import axios, { AxiosRequestConfig } from "axios";
import { AppError } from "./error.js";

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

export const proxyRequest = async <T = any>(
  config: AxiosRequestConfig,
): Promise<T> => {
  try {
    const response = await axios(config);
    return response.data;
  } catch (error: any) {
    if (axios.isAxiosError(error) && error.response) {
      const errData = error.response.data;
      throw new AppError(
        errData.message || "Downstream service error",
        error.response.status,
        errData.code ?? "",
        errData.details ?? null,
      );
    }

    throw new AppError(
      "Target service is currently unreachable",
      503,
      "SERVICE_UNAVAILABLE",
    );
  }
};
