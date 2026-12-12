/** Ставит фокус в поле, а курсор — за последний символ. */
export function rtCaretToEnd(node: HTMLTextAreaElement): void {
    node.focus();
    node.setSelectionRange(node.value.length, node.value.length);
}
