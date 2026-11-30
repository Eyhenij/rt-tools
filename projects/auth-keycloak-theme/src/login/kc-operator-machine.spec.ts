import { IOperatorSigns, isOperatorMachine, OPERATOR_KEY, operatorMachineOf } from './kc-operator-machine';

/** The marks of a page with nothing in them, the given ones laid over. */
function signs(overrides: Partial<IOperatorSigns> = {}): IOperatorSigns {
    return { search: '', stored: null, cookie: '', ...overrides };
}

/** Opens the page at the given query and with the given cookie. */
function openPage(search: string, cookie: string = ''): void {
    window.history.replaceState(null, '', `/realms/rt/protocol/openid-connect/auth${search}`);
    if (cookie !== '') {
        document.cookie = cookie;
    }
}

function clearCookies(): void {
    document.cookie.split(';').forEach((part: string): void => {
        const name: string = part.split('=')[0]?.trim() ?? '';
        if (name !== '') {
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
        }
    });
}

describe('operatorMachineOf', () => {
    it('SC-AUTH-124 — the flag in the address marks the machine and asks to store the key', () => {
        expect(operatorMachineOf(signs({ search: '?client_id=admin&vm_operator=1' }))).toEqual({ operator: true, remember: true });
        expect(operatorMachineOf(signs({ search: '?vm_operator=0' }))).toEqual({ operator: false, remember: false });
        expect(operatorMachineOf(signs({ search: '?vm_operator=true' }))).toEqual({ operator: false, remember: false });
    });

    it('SC-AUTH-125 — the stored key marks the machine and asks to store nothing', () => {
        expect(operatorMachineOf(signs({ stored: 'true' }))).toEqual({ operator: true, remember: false });
        expect(operatorMachineOf(signs({ stored: 'false' }))).toEqual({ operator: false, remember: false });
        expect(operatorMachineOf(signs({ stored: '1' }))).toEqual({ operator: false, remember: false });
    });

    it('SC-AUTH-126 — the cookie of the admin marks the machine among other cookies', () => {
        expect(operatorMachineOf(signs({ cookie: 'theme=dark; vm_operator_machine=1; lang=ru' }))).toEqual({
            operator: true,
            remember: false,
        });
        expect(operatorMachineOf(signs({ cookie: 'vm_operator_machine=0' }))).toEqual({ operator: false, remember: false });
        expect(operatorMachineOf(signs({ cookie: 'x_vm_operator_machine=1; vm_operator_machine_old=1' }))).toEqual({
            operator: false,
            remember: false,
        });
    });

    it('SC-AUTH-127 — a page without the flag, the key and the cookie is no operator page', () => {
        expect(operatorMachineOf(signs({ search: '?client_id=admin', cookie: 'theme=dark' }))).toEqual({
            operator: false,
            remember: false,
        });
    });
});

describe('isOperatorMachine', () => {
    afterEach(() => {
        jest.restoreAllMocks();
        window.localStorage.clear();
        clearCookies();
        openPage('');
    });

    it('SC-AUTH-124 — the flag stores the key, and the next page without the flag is an operator page', () => {
        openPage('?vm_operator=1');
        expect(isOperatorMachine(window)).toBe(true);
        expect(window.localStorage.getItem(OPERATOR_KEY)).toBe('true');

        openPage('?client_id=admin');
        expect(isOperatorMachine(window)).toBe(true);
    });

    it('SC-AUTH-124 — the flag leaves the address, and the other parameters of the entry stay', () => {
        openPage('?client_id=admin&vm_operator=1&state=s1#frag');
        expect(isOperatorMachine(window)).toBe(true);
        expect(window.location.search).toBe('?client_id=admin&state=s1');
        expect(window.location.hash).toBe('#frag');
    });

    it('SC-AUTH-124 — the flag marks the page when the history refuses the address change', () => {
        openPage('?vm_operator=1');
        jest.spyOn(History.prototype, 'replaceState').mockImplementation((): void => {
            throw new DOMException('the history is closed', 'SecurityError');
        });
        expect(isOperatorMachine(window)).toBe(true);
        expect(window.localStorage.getItem(OPERATOR_KEY)).toBe('true');
    });

    it('SC-AUTH-124 — a page without the flag keeps its address as it is', () => {
        openPage('?client_id=admin&vm_operator=0');
        expect(isOperatorMachine(window)).toBe(false);
        expect(window.location.search).toBe('?client_id=admin&vm_operator=0');
    });

    it('SC-AUTH-125 — vm_operator=0 takes no stored mark off', () => {
        window.localStorage.setItem(OPERATOR_KEY, 'true');
        openPage('?vm_operator=0');
        expect(isOperatorMachine(window)).toBe(true);
        expect(window.localStorage.getItem(OPERATOR_KEY)).toBe('true');
    });

    it('SC-AUTH-124 — the flag marks the page when the storage refuses the write', () => {
        jest.spyOn(Storage.prototype, 'setItem').mockImplementation((): void => {
            throw new Error('the storage is closed');
        });
        openPage('?vm_operator=1');
        expect(isOperatorMachine(window)).toBe(true);
    });

    it('SC-AUTH-125 — the stored key marks the page', () => {
        window.localStorage.setItem(OPERATOR_KEY, 'true');
        expect(isOperatorMachine(window)).toBe(true);
    });

    it('SC-AUTH-126 — the cookie marks the page and stores no key', () => {
        openPage('', 'vm_operator_machine=1');
        expect(isOperatorMachine(window)).toBe(true);
        expect(window.localStorage.getItem(OPERATOR_KEY)).toBeNull();
    });

    it('SC-AUTH-127 — a page with an empty storage and no marks is no operator page', () => {
        openPage('?client_id=admin', 'theme=dark');
        expect(isOperatorMachine(window)).toBe(false);
        expect(window.localStorage.getItem(OPERATOR_KEY)).toBeNull();
    });

    it('SC-AUTH-127 — a page whose storage refuses the read and with no marks is no operator page', () => {
        jest.spyOn(Storage.prototype, 'getItem').mockImplementation((): string | null => {
            throw new Error('the storage is closed');
        });
        expect(isOperatorMachine(window)).toBe(false);
    });

    it('SC-AUTH-124 — the flag marks the page when the document refuses the cookie read', () => {
        jest.spyOn(Document.prototype, 'cookie', 'get').mockImplementation((): string => {
            throw new DOMException('the document has no origin of its own', 'SecurityError');
        });
        openPage('?vm_operator=1');
        expect(isOperatorMachine(window)).toBe(true);
    });

    it('SC-AUTH-127 — a page whose document refuses the cookie read and with no marks is no operator page', () => {
        jest.spyOn(Document.prototype, 'cookie', 'get').mockImplementation((): string => {
            throw new DOMException('the document has no origin of its own', 'SecurityError');
        });
        expect(isOperatorMachine(window)).toBe(false);
    });

    it('SC-AUTH-128 — the internal key of the admin does not mark the page', () => {
        window.localStorage.setItem('vm.analytics.internal', 'true');
        expect(isOperatorMachine(window)).toBe(false);
    });
});
