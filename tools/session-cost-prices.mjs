/**
 * The prices of the models a session calls, in dollars per million tokens of each kind: one table, so a
 * new model or a new price is one row. The numbers are the first-party API rates of the reference the
 * date below names; they are not fetched, and a model with no row is priced by nobody — the report
 * names it with its count of calls instead of guessing.
 *
 * A write into the cache costs 1.25 of the input for the five-minute lifetime and 2 for the hour; a
 * read has a price of its own per model. `<synthetic>` is a reply the client wrote itself, and it costs
 * nothing.
 */

/** The day the table was checked against the price list. */
export const PRICES_CHECKED = '2026-11-03';

const WRITE_5M = 1.25;
const WRITE_1H = 2;

/** model → [input, output, cache read], dollars per million tokens. */
const PRICES = {
    'claude-fable-5-2': [8, 40, 0.2],
    'claude-fable-5-1': [10, 50, 0.25],
    'claude-fable-5': [10, 50, 1],
    'claude-opus-5-5': [4, 20, 0.2],
    'claude-opus-5': [5, 25, 0.5],
    'claude-opus-4-8': [5, 25, 0.5],
    'claude-opus-4-7': [5, 25, 0.5],
    'claude-opus-4-6': [5, 25, 0.5],
    'claude-sonnet-5-5': [2, 10, 0.1],
    'claude-sonnet-5': [2, 10, 0.2],
    'claude-sonnet-4-6': [3, 15, 0.3],
    'claude-haiku-5-5': [0.1, 0.5, 0.01],
    'claude-haiku-4-5': [1, 5, 0.1],
    '<synthetic>': [0, 0, 0],
};

/** The price of every kind of token for the model, or null where the table has no row for it. */
export function priceOf(model) {
    const row = PRICES[model];
    if (!row) return null;
    const [input, output, read] = row;
    return { input, output, read, write5m: input * WRITE_5M, write1h: input * WRITE_1H };
}
