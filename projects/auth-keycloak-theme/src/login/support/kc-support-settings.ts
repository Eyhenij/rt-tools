import { realmEntryOf, TThemeProperties } from '../kc-realm-entry';

/** The theme property with the addresses of the support services, `realm=address`. */
const SERVICE_PROPERTY: string = 'SUPPORT_API_BY_REALM';

/** The theme property with the site keys of the robot check, `realm=key`. */
const CAPTCHA_PROPERTY: string = 'SUPPORT_CAPTCHA_BY_REALM';

/** The hosts a plain `http` address is taken from: a service on the machine of the developer. */
const LOCAL_HOSTS: readonly string[] = ['localhost', '127.0.0.1'];

/** What the chat needs of the login node: where the support service is and the key of its robot check. */
export interface IKcSupportSettings {
    readonly service: string;
    readonly captchaKey: string;
}

/** A web address the chat may call, without the slash at its end; `null` for anything else. */
function serviceAddressOf(value: string): string | null {
    let address: URL;
    try {
        address = new URL(value);
    } catch {
        return null;
    }
    const safe: boolean = address.protocol === 'https:' || (address.protocol === 'http:' && LOCAL_HOSTS.includes(address.hostname));

    return safe ? address.href.replace(/\/$/, '') : null;
}

/**
 * The chat settings of the realm the page belongs to. Without the address or without the key there
 * is no chat: the service refuses every first letter that passed no robot check.
 */
export function supportSettingsOf(properties: TThemeProperties | undefined, realm: string): IKcSupportSettings | null {
    const service: string | null = serviceAddressOf(realmEntryOf(properties, SERVICE_PROPERTY, realm));
    const captchaKey: string = realmEntryOf(properties, CAPTCHA_PROPERTY, realm);

    return service === null || captchaKey === '' ? null : { service, captchaKey };
}
