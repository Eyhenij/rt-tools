import { ConfigError, EBranchForm, ETaskFolder, IConfig, parseConfig } from './config.js';

describe('parseConfig — профиль дерева flow', () => {
    it('SC-AK-2071 — без блока flow профиль по умолчанию', () => {
        expect(parseConfig('{}').flow).toEqual({
            base: '',
            branch: EBranchForm.KeyNumberSlug,
            taskFolder: ETaskFolder.History,
            epics: true,
        });
    });

    it('SC-AK-2077 — блок flow читает все четыре поля', () => {
        const config: IConfig = parseConfig('{"flow":{"base":"develop","branch":"type/key-number","taskFolder":"workcopy","epics":false}}');

        expect(config.flow).toEqual({ base: 'develop', branch: EBranchForm.TypeKeyNumber, taskFolder: ETaskFolder.Workcopy, epics: false });
    });

    it.each([
        ['{"flow":{"branch":"key/number"}}', 'flow.branch'],
        ['{"flow":{"taskFolder":"disk"}}', 'flow.taskFolder'],
        ['{"flow":{"epics":"no"}}', 'flow.epics'],
        ['{"flow":"develop"}', 'flow'],
        ['{"variants":{"host":"azure"}}', 'flow.epics'],
        ['{"variants":{"host":"azure"},"flow":{"epics":true}}', 'flow.epics'],
    ])('SC-AK-2077 — неизвестное значение %s отказывает с именем поля', (text: string, field: string) => {
        expect(() => parseConfig(text)).toThrow(ConfigError);
        expect(() => parseConfig(text)).toThrow(field);
    });
});

describe('parseConfig — выключенные роли', () => {
    it('список ролей читается именами файлов без расширения', () => {
        const config: IConfig = parseConfig('{"rolesOff":["strict-teacher","conscience"]}');

        expect(config.rolesOff).toEqual(['strict-teacher', 'conscience']);
    });

    it('без ключа список пуст — дерево ничего не выключало', () => {
        expect(parseConfig('{}').rolesOff).toEqual([]);
    });

    it('выключение роли не трогает остальную настройку', () => {
        const config: IConfig = parseConfig('{"rolesOff":["strict-teacher"],"skip":["rules/api-layer.md"]}');

        expect(config.skip).toEqual(['rules/api-layer.md']);
        expect(config.observe).toBe(true);
    });
});
