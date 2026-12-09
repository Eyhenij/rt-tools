import { RtScrollRest } from './scroll-rest';

describe('RtScrollRest — ряд встал', (): void => {
    let row: HTMLElement;
    let calls: number;
    let rest: RtScrollRest;

    const fire: (name: string) => void = (name: string): void => {
        row.dispatchEvent(new Event(name));
    };

    beforeEach((): void => {
        jest.useFakeTimers();
        row = document.createElement('div');
        document.body.append(row);
        calls = 0;
        rest = new RtScrollRest();
        rest.attach(row, (): void => {
            calls++;
        });
    });

    afterEach((): void => {
        rest.detach();
        row.remove();
        jest.useRealTimers();
    });

    it('SC-UKV-2241 — прокрутка без пальца: зов один раз по концу прокрутки и ни разу во время неё', (): void => {
        fire('scroll');
        fire('scroll');
        jest.advanceTimersByTime(150);
        fire('scroll');
        expect(calls).toBe(0);
        fire('scrollend');
        expect(calls).toBe(1);
        jest.advanceTimersByTime(500);
        expect(calls).toBe(1);
    });

    it('SC-UKV-2241 — без события конца прокрутки ряд встаёт по 200 мс тишины', (): void => {
        fire('scroll');
        jest.advanceTimersByTime(150);
        fire('scroll');
        jest.advanceTimersByTime(199);
        expect(calls).toBe(0);
        jest.advanceTimersByTime(1);
        expect(calls).toBe(1);
    });

    it('SC-UKV-2241 — палец держит ряд дольше тишины: зов ждёт, пока палец поднимут', (): void => {
        fire('touchstart');
        fire('scroll');
        jest.advanceTimersByTime(400);
        fire('scrollend');
        expect(calls).toBe(0);
        fire('touchend');
        expect(calls).toBe(1);
    });

    it('SC-UKV-2241 — палец постоял, потом смахнул ряд: инерция после подъёма не получает зова до своего конца', (): void => {
        fire('touchstart');
        fire('scroll');
        jest.advanceTimersByTime(400);
        fire('scroll');
        fire('touchend');
        expect(calls).toBe(0);
        fire('scroll');
        jest.advanceTimersByTime(100);
        expect(calls).toBe(0);
        fire('scrollend');
        expect(calls).toBe(1);
    });

    it('SC-UKV-2241 — касание без прокрутки и снятый ряд владельца не зовут', (): void => {
        fire('touchstart');
        fire('touchend');
        expect(calls).toBe(0);
        rest.detach();
        fire('scroll');
        jest.advanceTimersByTime(500);
        expect(calls).toBe(0);
    });
});
