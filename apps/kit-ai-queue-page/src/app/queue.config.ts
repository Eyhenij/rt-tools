import {
    ApplicationConfig,
    inject,
    provideAppInitializer,
    provideBrowserGlobalErrorListeners,
    provideZonelessChangeDetection,
} from '@angular/core';
import { provideRtStorage, provideRtUtils } from '@rt-tools/core';
import { provideRtIcons, ThemeService } from '@rt-tools/ui-kit-v2';

/**
 * Настройка страницы стенда с очередью вопросов.
 *
 * Значки набора сборка публикует по адресу `/icons`, как у страницы переписок. Подписи — английское умолчание
 * набора: тест ищет кнопки по меткам `qa-dataid`, а не по словам.
 */
export const queueConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        provideZonelessChangeDetection(),
        provideRtUtils(),
        provideRtStorage(),
        provideRtIcons(),
        provideAppInitializer((): void => {
            inject(ThemeService);
        }),
    ],
};
