import { IConfig, parseConfig } from './config.js';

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

describe('parseConfig — предел старта дерева (SC-AK-2384)', () => {
    it('без ключа предела нет — берётся предел хоста', () => {
        expect(parseConfig('{}').startLimit).toBeNull();
    });

    it('целое число читается пределом', () => {
        expect(parseConfig('{"startLimit":8000}').startLimit).toBe(8000);
    });

    it('не число и не целое отбивается', () => {
        expect(() => parseConfig('{"startLimit":"8000"}')).toThrow('startLimit');
        expect(() => parseConfig('{"startLimit":0}')).toThrow('startLimit');
    });
});
