/**
 * Куда идёт фокус панели без поля сообщения: на кнопку «Conversations», а в колонке бесед, где её
 * нет, на строку выбранной беседы. Строка берётся после отрисовки: смена режима вместе с выбором
 * перерисовывает список, и нажатая строка уходит из документа. Без выбора беседы цели в колонке нет.
 */
export function readonlyFocusTarget(
    panel: HTMLElement,
    rows: readonly { readonly id: string }[],
    chosen: string | null
): HTMLElement | null {
    const button: HTMLElement | null = panel.querySelector<HTMLElement>('[qa-dataid="ai-chat-threads"] button');
    const index: number = rows.findIndex((row: { readonly id: string }): boolean => row.id === chosen);

    return button ?? panel.querySelectorAll<HTMLElement>('[qa-dataid="thread-list-row"]')[index] ?? null;
}
