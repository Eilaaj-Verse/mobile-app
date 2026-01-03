interface CountryTelephoneRecord {
  name: string;
  iso2: string;
  dialCode: string;
  priority?: number;
  areaCodes?: string[] | null;
  format?: string;
}

declare module 'country-telephone-data' {
  export const allCountries: CountryTelephoneRecord[];
}
