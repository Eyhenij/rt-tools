/**
 * Сумма потолков хуков старта против предела старта: тексты хуков приходят аргументом, диска нет.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { IStartHook, START_LIMIT, START_RESERVE, START_SEPARATOR, startCeilingProblems, startSum } from './start-ceilings.js';

const hook: (id: string, ceiling: number | null) => IStartHook = (id: string, ceiling: number | null): IStartHook => ({
    id,
    text: ['#!/usr/bin/env bash', '# rt-hook: SessionStart startup', ceiling === null ? '' : `# rt-start: 10 ${ceiling}`, 'echo'].join(
        '\n'
    ),
});

describe('start-ceilings', (): void => {
    it('SC-AK-2383 — сумма считает разделители между частями и резерв диспетчера', (): void => {
        expect(startSum([100, 200, 300])).toBe(600 + 2 * START_SEPARATOR + START_RESERVE);
    });

    it('SC-AK-2341 — сумма в пределе старта ничего не отбивает', (): void => {
        expect(startCeilingProblems([hook('hooks/a.sh', 4000), hook('hooks/b.sh', 4000)], null)).toEqual([]);
    });

    it('SC-AK-2341 — сумма сверх предела старта отбивается с числами', (): void => {
        const problems: readonly string[] = startCeilingProblems([hook('hooks/a.sh', 5000), hook('hooks/b.sh', 5000)], null);
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain(`предела старта ${START_LIMIT}`);
    });

    it('SC-AK-2384 — настройка дерева ниже суммы отбивается', (): void => {
        const problems: readonly string[] = startCeilingProblems([hook('hooks/a.sh', 3000)], 2000);
        expect(problems).toHaveLength(1);
        expect(problems[0]).toContain('startLimit дерева 2000');
    });

    it('SC-AK-2384 — настройка дерева выше предела хоста отбивается', (): void => {
        expect(startCeilingProblems([hook('hooks/a.sh', 100)], START_LIMIT + 1)[0]).toContain('выше предела хоста');
    });

    it('SC-AK-2341 — хук старта без потолка назван', (): void => {
        expect(startCeilingProblems([hook('hooks/bare.sh', null)], null)[0]).toContain('hooks/bare.sh');
    });

    it('SC-AK-2341 — хук другого события не считается', (): void => {
        const other: IStartHook = { id: 'hooks/stop.sh', text: '# rt-hook: Stop\n# rt-start: 10 99999' };
        expect(startCeilingProblems([other], null)).toEqual([]);
    });

    it('SC-AK-2341 — настоящие хуки старта пакета укладываются в предел', (): void => {
        const dir: string = join(__dirname, '../../assets/hooks');
        const hooks: IStartHook[] = readdirSync(dir)
            .filter((name: string): boolean => name.endsWith('.sh'))
            .map((name: string): IStartHook => ({ id: `hooks/${name}`, text: readFileSync(join(dir, name), 'utf8') }));
        expect(startCeilingProblems(hooks, null)).toEqual([]);
    });
});
