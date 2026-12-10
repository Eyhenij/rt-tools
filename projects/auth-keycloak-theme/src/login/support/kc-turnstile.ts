import { loadPageScripts } from '../kc-page-scripts';

/** The script of Cloudflare Turnstile; `explicit` leaves the drawing to the page. */
const SCRIPT: string = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

/** The colour scheme of the check. */
export enum ETurnstileTheme {
    Light = 'light',
    Dark = 'dark',
}

/** What the check is drawn with. */
export interface ITurnstileParams {
    readonly sitekey: string;
    readonly theme: ETurnstileTheme;
    readonly language: string;
    /** The check takes the width of its place. */
    readonly size: 'flexible';
    readonly callback: (token: string) => void;
    readonly 'expired-callback': () => void;
    readonly 'error-callback': () => void;
}

/** The part of the script the theme calls. */
export interface ITurnstileApi {
    render(container: HTMLElement, params: ITurnstileParams): string;
    reset(widget: string): void;
    remove(widget: string): void;
}

function turnstileOf(view: Window): ITurnstileApi | null {
    const api: unknown = Reflect.get(view, 'turnstile');

    return typeof api === 'object' && api !== null && typeof Reflect.get(api, 'render') === 'function' ? (api as ITurnstileApi) : null;
}

/** The loading of each script node: the page keeps one, and a window opened again waits for the same. */
const LOADINGS: WeakMap<HTMLScriptElement, Promise<ITurnstileApi | null>> = new WeakMap<HTMLScriptElement, Promise<ITurnstileApi | null>>();

/** Loads the script of the check once and gives its calls; null when it could not be loaded. */
export function whenTurnstileReady(view: Window): Promise<ITurnstileApi | null> {
    const ready: ITurnstileApi | null = turnstileOf(view);
    if (ready !== null) {
        return Promise.resolve(ready);
    }
    loadPageScripts(view.document, [SCRIPT]);
    const script: HTMLScriptElement | undefined = Array.from(view.document.scripts).find(
        (node: HTMLScriptElement): boolean => node.src === SCRIPT
    );
    if (script === undefined) {
        return Promise.resolve(null);
    }
    const loading: Promise<ITurnstileApi | null> =
        LOADINGS.get(script) ??
        new Promise((done: (api: ITurnstileApi | null) => void): void => {
            script.addEventListener('load', (): void => done(turnstileOf(view)));
            script.addEventListener('error', (): void => done(null));
        });
    LOADINGS.set(script, loading);

    return loading;
}
