import { supportSettingsOf } from './kc-support-settings';

const PROPERTIES: Readonly<Record<string, string>> = {
    SUPPORT_API_BY_REALM:
        'rt=https://api.example.com/support.v1.SupportService/, shop=http://localhost:3000/rpc,foreign=http://api.example.com/rpc,broken=api',
    SUPPORT_CAPTCHA_BY_REALM: 'rt=key-1, shop=key-2,foreign=key-3,broken=key-4,keyed=key-5',
};

describe('supportSettingsOf', () => {
    it('SC-AUTH-146 — each realm takes its own address and key', () => {
        expect(supportSettingsOf(PROPERTIES, 'rt')).toEqual({
            service: 'https://api.example.com/support.v1.SupportService',
            captchaKey: 'key-1',
        });
        expect(supportSettingsOf(PROPERTIES, 'shop')).toEqual({ service: 'http://localhost:3000/rpc', captchaKey: 'key-2' });
    });

    it('SC-AUTH-146 — a malformed or unsafe address counts as absent, and so does an address or a key alone', () => {
        expect(supportSettingsOf(undefined, 'rt')).toBeNull();
        expect(supportSettingsOf({ SUPPORT_API_BY_REALM: '', SUPPORT_CAPTCHA_BY_REALM: '' }, 'rt')).toBeNull();
        expect(supportSettingsOf(PROPERTIES, 'other')).toBeNull();
        expect(supportSettingsOf(PROPERTIES, 'broken')).toBeNull();
        expect(supportSettingsOf(PROPERTIES, 'foreign')).toBeNull();
        expect(supportSettingsOf(PROPERTIES, 'keyed')).toBeNull();
        expect(supportSettingsOf({ SUPPORT_API_BY_REALM: 'rt=https://api.example.com' }, 'rt')).toBeNull();
    });
});
