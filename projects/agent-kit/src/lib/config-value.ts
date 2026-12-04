/**
 * Чтение значений конфига проекта: отказ разбора и проверки формы, общие для блоков конфига.
 */

export class ConfigError extends Error {}

export const isRecord: (value: unknown) => value is Record<string, unknown> = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** Строковый ключ конфига. Ключа нет — пустая строка: значение необязательное у всех четырёх. */
export function textOf(value: unknown, where: string): string {
    if (value === undefined || value === null) {
        return '';
    }
    if (typeof value !== 'string') {
        throw new ConfigError(`${where}: ожидается строка`);
    }

    return value.trim();
}
