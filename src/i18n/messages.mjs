import { getLocale, locales } from './locales.mjs';
import { catalogs } from './catalogs.mjs';

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const same = (left, right) => JSON.stringify([...left].sort()) === JSON.stringify([...right].sort());
const owns = (object, key) => Object.hasOwn(object, key);

function placeholders(text) {
  if (typeof text !== 'string' || text.trim() === '') {
    throw new TypeError('Messages must be non-empty strings');
  }
  const names = [...text.matchAll(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g)].map(match => match[1]);
  if (/[{}]/.test(text.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, ''))) {
    throw new TypeError('Malformed message placeholder');
  }
  return [...new Set(names)];
}

function inspectMessage(message, code) {
  if (typeof message === 'string') return { type: 'text', names: placeholders(message) };
  if (!isRecord(message) || message.type !== 'plural' ||
      typeof message.argument !== 'string' || !/^[a-zA-Z][a-zA-Z0-9]*$/.test(message.argument) ||
      !isRecord(message.forms) ||
      !same(Object.keys(message), ['type', 'argument', 'forms'])) {
    throw new TypeError('Expected text or a plural message with type, argument and forms');
  }
  const categories = new Intl.PluralRules(getLocale(code).format).resolvedOptions().pluralCategories;
  if (!same(Object.keys(message.forms), categories)) {
    throw new TypeError(`Plural forms must match locale categories: ${categories.join(', ')}`);
  }
  let names;
  for (const text of Object.values(message.forms)) {
    const current = [...new Set([...placeholders(text), message.argument])];
    if (names && !same(names, current)) throw new TypeError('Plural branch placeholders differ');
    names = current;
  }
  return { type: 'plural', argument: message.argument, names };
}

export function validateCatalogs(input) {
  const errors = [];
  if (!isRecord(input) || !isRecord(input.en)) return ['Missing English source catalog'];
  const expectedCodes = locales.map(locale => locale.code);
  for (const code of Object.keys(input)) {
    if (!expectedCodes.includes(code)) errors.push(`Unexpected locale: ${code}`);
  }
  const sourceKeys = Object.keys(input.en);
  if (sourceKeys.length === 0) errors.push('English source catalog must not be empty');
  for (const { code } of locales) {
    const catalog = input[code];
    if (!isRecord(catalog)) {
      errors.push(`Missing catalog: ${code}`);
      continue;
    }
    for (const key of sourceKeys) {
      if (!owns(catalog, key)) {
        errors.push(`${code}: missing key ${key}`);
        continue;
      }
      try {
        const source = inspectMessage(input.en[key], 'en');
        const target = inspectMessage(catalog[key], code);
        if (source.type !== target.type || source.argument !== target.argument ||
            !same(source.names, target.names)) {
          errors.push(`${code}: placeholder or message type mismatch at ${key}`);
        }
      } catch (error) {
        errors.push(`${code}: ${key}: ${error.message}`);
      }
    }
    for (const key of Object.keys(catalog)) {
      if (!owns(input.en, key)) errors.push(`${code}: unexpected key ${key}`);
    }
  }
  return errors;
}

export function message(code, key, values = {}, input = catalogs) {
  const locale = getLocale(code);
  const catalog = input[code];
  if (!isRecord(catalog) || !owns(catalog, key)) {
    throw new RangeError(`Missing translation: ${code}.${key}`);
  }
  const entry = catalog[key];
  const contract = inspectMessage(entry, code);
  if (!isRecord(values) || !same(Object.keys(values), contract.names)) {
    throw new TypeError(`Expected arguments for ${key}: ${contract.names.join(', ')}`);
  }
  for (const value of Object.values(values)) {
    if (typeof value !== 'string' && (typeof value !== 'number' || !Number.isFinite(value))) {
      throw new TypeError(`Invalid interpolation value for ${key}`);
    }
  }
  let text = entry;
  if (contract.type === 'plural') {
    const count = values[entry.argument];
    if (typeof count !== 'number' || !Number.isSafeInteger(count) || count < 0) {
      throw new RangeError('Plural counts must be non-negative safe integers');
    }
    text = entry.forms[new Intl.PluralRules(locale.format).select(count)];
  }
  return text.replace(/\{([a-zA-Z][a-zA-Z0-9]*)\}/g, (_, name) => {
    const value = values[name];
    return typeof value === 'number' ? new Intl.NumberFormat(locale.format).format(value) : value;
  });
}
