/** Developers, projects, languages and cities open as whole pages, not inside the current one: their in-app halves are too many files to host (see scripts/slim.mjs). */
export const isWhole = (path: string) => /^\/(dev|language|project\/[^?/]+|country\/[^?/]+)\/[^?/]/.test(path);
/** The address a browser needs, with the folder the site is served from. */
export const addressOf = (path: string) => `${process.env.BASE_PATH}${path}`;
