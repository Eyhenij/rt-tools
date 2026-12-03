/**
 * Страница стенда с очередью вопросов: `apps/kit-ai-queue-page`.
 *
 * Она показывает только части набора и живёт только на стенде сквозного набора, поэтому видит одни
 * публикуемые пакеты. Либы админки и приёмника ей не нужны: сервера у страницы нет.
 */
import { PACKAGE } from './message-bus-admin.tags.mjs';

export const kitAiQueuePageBoundaries = [
    {
        sourceTag: 'scope:kit-ai-queue-page-app',
        onlyDependOnLibsWithTags: [PACKAGE],
    },
];
