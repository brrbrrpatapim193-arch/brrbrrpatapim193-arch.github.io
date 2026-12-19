import { buildConverterPages } from './converters.mjs';
import { buildGuidePages } from './guides.mjs';
import { buildHomePage } from './home.mjs';
import { buildInfoPages } from './info.mjs';

/** Build every page definition for the static site. */
export function buildPages(ctx) {
  return [
    buildHomePage(ctx),
    ...buildConverterPages(ctx),
    ...buildGuidePages(ctx),
    ...buildInfoPages(ctx),
  ];
}
