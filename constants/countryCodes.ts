import { allCountries } from 'country-telephone-data';

export interface CountryOption {
  name: string;
  dialCode: string;
  iso2: string;
  flag: string;
  priority: number;
}

const isoToFlag = (iso?: string) =>
  iso
    ? iso
        .toUpperCase()
        .replace(/./g, (char) =>
          String.fromCodePoint(char.charCodeAt(0) + 127397)
        )
    : '';

const normalizeName = (fullName: string | undefined) =>
  fullName?.replace(/\s*\(.*\)$/, '').trim() || fullName || 'Unknown';

const normalizedCountries: CountryOption[] = allCountries
  .filter((country) => country.iso2 && country.dialCode)
  .map((country) => ({
    iso2: country.iso2.toUpperCase(),
    dialCode: `+${country.dialCode}`,
    name: normalizeName(country.name),
    flag: isoToFlag(country.iso2),
    priority: country.priority ?? 0,
  }))
  .sort((a, b) => {
    if (a.priority !== b.priority) {
      return a.priority - b.priority;
    }
    return a.name.localeCompare(b.name);
  });

export const countryOptions = normalizedCountries;
