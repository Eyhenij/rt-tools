/** The theme properties Keycloak puts on the page. */
export type TThemeProperties = Readonly<Record<string, string | undefined>>;

/**
 * What a theme property holds for one realm. One login node serves every product, so such a property
 * carries an entry per realm, `realm=value`, entries separated by commas. A realm without an entry
 * gets an empty value.
 */
export function realmEntryOf(properties: TThemeProperties | undefined, property: string, realm: string): string {
    const entry: string =
        (properties?.[property] ?? '')
            .split(',')
            .map((part: string): string => part.trim())
            .find((part: string): boolean => part.includes('=') && part.slice(0, part.indexOf('=')).trim() === realm) ?? '';

    return entry.slice(entry.indexOf('=') + 1).trim();
}
