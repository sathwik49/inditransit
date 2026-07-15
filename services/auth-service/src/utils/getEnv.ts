export const getEnv = (key: string, defaultValue?: any) => {
  const value = process.env[key];
  if (value === undefined) {
    if (defaultValue) {
      return defaultValue;
    }
    throw new Error(`Env value for ${key} is not available`);
  }
  return value;
};
