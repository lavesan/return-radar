/** The one place server code writes to the console (Vercel captures it as function logs). */
export const log = {
  warn(message: string, detail?: unknown) {
    // eslint-disable-next-line quality/no-direct-console -- this IS the project logger
    console.warn(message, detail instanceof Error ? detail.message : (detail ?? ""));
  },
};
