/** A country's flag, drawn to fit a circle. */
export const roundFlag = (iso: string) => `${process.env.BASE_PATH}/flags/${iso.toLowerCase()}.svg`;
