/**
 * The names of the answer of Keycloak. Since 26.8 it refuses a return address carrying one of them
 * in the query or in the fragment, whatever the case of the letters.
 */
const ANSWER_NAMES: ReadonlySet<string> = new Set<string>([
    'access_token',
    'code',
    'error',
    'error_description',
    'expires_in',
    'id_token',
    'iss',
    'kc_action',
    'kc_action_status',
    'response',
    'session_state',
    'state',
    'token_type',
]);

/** The mark a name of the application wears on its way through the entry. */
const KEPT: string = 'rt-kept-';

type TRewrite = (pairs: string[], inFragment: boolean) => string[];

/** The name of a `name=value` pair, decoded and in the case it is written in. */
function nameOf(pair: string): string {
    const written: string = pair.split('=', 1)[0].replace(/\+/g, ' ');
    try {
        return decodeURIComponent(written);
    } catch {
        return written;
    }
}

/** A name Keycloak refuses: it compares without the case of the letters. */
function isTaken(pair: string): boolean {
    return ANSWER_NAMES.has(nameOf(pair).toLowerCase());
}

/** A name of the answer as the adapter reads it: in lower case only. */
function isOfAnswer(pair: string): boolean {
    return ANSWER_NAMES.has(nameOf(pair));
}

/** An answer the adapter reads: a state with a code or with an error. */
function isAnswer(pairs: string[]): boolean {
    const names: string[] = pairs.map(nameOf);
    return names.includes('state') && (names.includes('code') || names.includes('error'));
}

/** One part of the address after its sign; a part left without pairs goes with the sign. */
function rewritePart(sign: string, part: string | undefined, inFragment: boolean, rewrite: TRewrite): string {
    if (part === undefined) {
        return '';
    }
    const written: string = rewrite(part.split('&'), inFragment).join('&');
    return written === '' && part !== '' ? '' : `${sign}${written}`;
}

/** Rewrites the pairs of the query and of the fragment; the rest of the address stays as written. */
function rewriteAddress(href: string, rewrite: TRewrite): string {
    const [, path, query, fragment]: string[] = /^([^?#]*)(?:\?([^#]*))?(?:#([\s\S]*))?$/.exec(href) as RegExpExecArray;
    return `${path}${rewritePart('?', query, false, rewrite)}${rewritePart('#', fragment, true, rewrite)}`;
}

/**
 * The address as Keycloak accepts it to return to: a name of its answer used by the application
 * gets a mark. An answer left in the fragment is dropped, as the adapter drops it from the page.
 */
export function shieldReturnAddress(href: string): string {
    return rewriteAddress(href, (pairs: string[], inFragment: boolean): string[] => {
        const answered: boolean = inFragment && isAnswer(pairs);
        return pairs
            .filter((pair: string): boolean => !(answered && isOfAnswer(pair)))
            .map((pair: string): string => (isTaken(pair) ? `${KEPT}${pair}` : pair));
    });
}

/** The address the application asked for: the marks of `shieldReturnAddress` taken off. */
export function restoreReturnAddress(href: string): string {
    return rewriteAddress(href, (pairs: string[]): string[] =>
        pairs.map((pair: string): string => (pair.startsWith(KEPT) && isTaken(pair.slice(KEPT.length)) ? pair.slice(KEPT.length) : pair))
    );
}
