/** A guild is found however it is typed, often all in lower case: "tsalab" reads "Tsalab". */
export const formatGuildName = (name: string): string =>
  name.trim().replace(/(^|\s)\S/g, (start) => start.toUpperCase());
