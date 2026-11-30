/**
 * The machine of a platform operator: a browser where the counters of the entry pages do not load.
 * The admin of a product marks it three ways — a flag in the address that leads to the entry, a key
 * in the browser storage and a cookie on the product domain with its subdomains. Any one of them is
 * enough. The key `vm.analytics.internal` the admin keeps for itself is not one of them.
 */

/** The query parameter by which the admin names an operator's machine in the address of the entry. */
const OPERATOR_PARAM: string = 'vm_operator';

/** The key of the browser storage that keeps the mark between the pages without the flag. */
export const OPERATOR_KEY: string = 'vm.analytics.operator-machine';

/** The cookie the admin sets on the product domain; the theme reads it and never writes it. */
const OPERATOR_COOKIE: string = 'vm_operator_machine';

const FLAG_ON: string = '1';
const KEY_ON: string = 'true';

/** What the page holds of the marks: the address query, the stored value of the key, the cookie string. */
export interface IOperatorSigns {
    readonly search: string;
    readonly stored: string | null;
    readonly cookie: string;
}

/** Whether the machine is an operator's, and whether the key is to be stored for the next pages. */
interface IOperatorVerdict {
    readonly operator: boolean;
    readonly remember: boolean;
}

/** The verdict on the marks of a page; the flag in the address alone asks to store the key. */
export function operatorMachineOf(signs: IOperatorSigns): IOperatorVerdict {
    const flagged: boolean = new URLSearchParams(signs.search).getAll(OPERATOR_PARAM).includes(FLAG_ON);
    const cookied: boolean = signs.cookie.split(';').some((part: string): boolean => part.trim() === `${OPERATOR_COOKIE}=${FLAG_ON}`);

    return { operator: flagged || signs.stored === KEY_ON || cookied, remember: flagged };
}

/** The stored value of the key; a storage the browser refuses holds nothing. */
function storedKey(view: Window): string | null {
    try {
        return view.localStorage.getItem(OPERATOR_KEY);
    } catch {
        return null;
    }
}

/** Stores the key; a storage the browser refuses keeps nothing, and the page goes on. */
function storeKey(view: Window): void {
    try {
        view.localStorage.setItem(OPERATOR_KEY, KEY_ON);
    } catch {
        // The flag and the cookie still mark this page; only the next pages lose the mark.
    }
}

/** The cookie string; a document without an origin of its own throws on the read and holds nothing. */
function cookieOf(view: Window): string {
    try {
        return view.document.cookie;
    } catch {
        return '';
    }
}

/**
 * Takes the flag out of the address once the key holds the mark: an address copied from the
 * operator's browser and sent to a person would mark the browser that opens it.
 */
function dropFlag(view: Window): void {
    const address: URL = new URL(view.location.href);
    address.searchParams.delete(OPERATOR_PARAM);
    try {
        view.history.replaceState(view.history.state, '', address.toString());
    } catch {
        // A history the browser refuses keeps the flag in the address; the page still draws.
    }
}

/**
 * Whether the page is opened on an operator's machine. The flag in the address stores the key under
 * its exact name, so the next pages of the entry without the flag know the machine too, and leaves
 * the address.
 */
export function isOperatorMachine(view: Window): boolean {
    const verdict: IOperatorVerdict = operatorMachineOf({
        search: view.location.search,
        stored: storedKey(view),
        cookie: cookieOf(view),
    });
    if (verdict.remember) {
        storeKey(view);
        dropFlag(view);
    }

    return verdict.operator;
}
