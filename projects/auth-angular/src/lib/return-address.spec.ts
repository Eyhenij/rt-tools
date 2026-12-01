import { restoreReturnAddress, shieldReturnAddress } from './return-address';

const PAGE: string = 'https://admin.test/records';

describe('the return address of the entry', () => {
    it.each([
        'state',
        'code',
        'session_state',
        'iss',
        'error',
        'error_description',
        'response',
        'access_token',
        'id_token',
        'token_type',
        'expires_in',
        'kc_action',
        'kc_action_status',
        'STATE',
        'st%61te',
    ])('SC-AUTH-134 — the name %s of the application is marked and comes back as it was', (name: string) => {
        const asked: string = `${PAGE}?page=2&${name}=a%20b&sort=state`;
        const sent: string = shieldReturnAddress(asked);

        expect(sent).toBe(`${PAGE}?page=2&rt-kept-${name}=a%20b&sort=state`);
        expect(restoreReturnAddress(sent)).toBe(asked);
    });

    it('SC-AUTH-134 — the names of the fragment are marked too, with a value or without one', () => {
        const asked: string = `${PAGE}?state#tab=1&code`;
        const sent: string = shieldReturnAddress(asked);

        expect(sent).toBe(`${PAGE}?rt-kept-state#tab=1&rt-kept-code`);
        expect(restoreReturnAddress(sent)).toBe(asked);
    });

    it.each([PAGE, `${PAGE}?`, `${PAGE}#`, `${PAGE}?page=2&filter[state]=new&error_uri=x#section`, `${PAGE}?q=a+b&broken=%E0%A4%A&&x`])(
        'SC-AUTH-134 — an address without the names stays as written: %s',
        (asked: string) => {
            expect(shieldReturnAddress(asked)).toBe(asked);
            expect(restoreReturnAddress(asked)).toBe(asked);
        }
    );

    it('SC-AUTH-134 — an answer left in the fragment is dropped, the rest of the address is kept', () => {
        expect(shieldReturnAddress(`${PAGE}?state=new#state=s-1&session_state=k-1&code=c-1`)).toBe(`${PAGE}?rt-kept-state=new`);
        expect(shieldReturnAddress(`${PAGE}#tab=1&error=login_required&state=s-1`)).toBe(`${PAGE}#tab=1`);
    });

    it('SC-AUTH-134 — a name written in other letters is not a part of the answer and is kept', () => {
        expect(shieldReturnAddress(`${PAGE}#State=1&Code=2`)).toBe(`${PAGE}#rt-kept-State=1&rt-kept-Code=2`);
        expect(shieldReturnAddress(`${PAGE}#Code=7&state=s-1&code=c-1`)).toBe(`${PAGE}#rt-kept-Code=7`);
    });

    it('SC-AUTH-134 — a mark on another name is left alone', () => {
        expect(restoreReturnAddress(`${PAGE}?rt-kept-page=2`)).toBe(`${PAGE}?rt-kept-page=2`);
        expect(shieldReturnAddress(`${PAGE}?rt-kept-state=new`)).toBe(`${PAGE}?rt-kept-state=new`);
    });
});
