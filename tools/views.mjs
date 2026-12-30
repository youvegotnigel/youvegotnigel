// Profile views, counted by komarev.com. The README loads its badge as a 1px image, which is what adds a view.
import { USER } from './config.mjs';

export const parseViews = (svg) => {
  const count = svg.match(/>([\d,]+)<\/text>/)?.[1];
  if (!count) throw new Error('No count in the profile views badge');
  return Number(count.replaceAll(',', ''));
};

/** The current count, or the previous one if the counter cannot be read. */
export const profileViews = async (previous, get = fetch) => {
  try {
    const response = await get(`https://komarev.com/ghpvc/?username=${USER}`, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return parseViews(await response.text());
  } catch (error) {
    console.warn(`Profile views not refreshed: ${error.message}`);
    return previous;
  }
};
