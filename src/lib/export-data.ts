/** Build the JSON document offered by "Descargar mis datos". */
export function buildExport(input: {
  email?: string;
  profile: unknown;
  dayLogs: unknown[];
  cycleRecords: unknown[];
  now?: Date;
}) {
  return {
    exportedAt: (input.now ?? new Date()).toISOString(),
    email: input.email ?? null,
    profile: input.profile,
    dayLogs: input.dayLogs,
    cycleRecords: input.cycleRecords,
  };
}
