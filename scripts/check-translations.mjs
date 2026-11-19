import { catalogs } from '../src/i18n/catalogs.mjs';
import { validateCatalogs } from '../src/i18n/messages.mjs';

const errors = validateCatalogs(catalogs);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`Catalog structure valid: ${Object.keys(catalogs).length} locales; linguistic review pending.`);
}
