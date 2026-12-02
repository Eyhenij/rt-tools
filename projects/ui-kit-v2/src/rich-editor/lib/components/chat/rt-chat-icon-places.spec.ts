import { Provider } from '@angular/core';
import { ComponentFixture } from '@angular/core/testing';

import { RT_ICON_GLYPH_STRATEGY } from '../../../../lib/components/icon/rt-icon-font.service';
import { QuillMock } from '../../../../testing/quill-mock';
import { createRtFixture } from '../../../../testing/rt-kit-testing';
import { RtAiChatComponent } from '../ai-chat/rt-ai-chat.component';
import { RtChatComponent } from './rt-chat.component';

jest.mock('quill', (): { __esModule: true; default: typeof QuillMock } => ({ __esModule: true, default: QuillMock }));

const MAP_FIRST: Provider[] = [{ provide: RT_ICON_GLYPH_STRATEGY, useValue: 'map-first' }];

/** Лигатуры, которые нарисовал узел. */
function ligatures(fixture: ComponentFixture<unknown>): string[] {
    return [...(fixture.nativeElement as HTMLElement).querySelectorAll('.rt-icon__glyph')].map(
        (node: Element): string => node.textContent?.trim() ?? ''
    );
}

/** Рисунки кита, которые нарисовал узел, по ссылке на символ. */
function kitDrawings(fixture: ComponentFixture<unknown>): string[] {
    return [...(fixture.nativeElement as HTMLElement).querySelectorAll('use')].map(
        (node: Element): string => node.getAttribute('href') ?? ''
    );
}

describe('Места иконки чатов — один вход', (): void => {
    it('SC-UKV-2106 — новый вход заглушки чата рисует по стратегии', (): void => {
        const fixture: ComponentFixture<RtChatComponent> = createRtFixture(
            RtChatComponent,
            { hasThread: false, emptyGlyph: 'pets' },
            { providers: MAP_FIRST }
        );

        expect(ligatures(fixture)).toContain('pets');
    });

    it('SC-UKV-2107 — у заглушки чата новый вход побеждает старый', (): void => {
        const fixture: ComponentFixture<RtChatComponent> = createRtFixture(
            RtChatComponent,
            { hasThread: false, emptyIcon: 'star', emptyGlyph: 'pets' },
            { providers: MAP_FIRST }
        );

        expect(ligatures(fixture)).toContain('pets');
        expect(kitDrawings(fixture)).not.toContain('#rt-icon-star');
    });

    it('SC-UKV-2106 — новый вход строк-превью чата с ассистентом рисует по стратегии', (): void => {
        const fixture: ComponentFixture<RtAiChatComponent> = createRtFixture(
            RtAiChatComponent,
            { threads: [], fullScreen: true, emptyPreviewGlyphs: ['pets'] },
            { providers: MAP_FIRST }
        );

        expect(ligatures(fixture)).toContain('pets');
    });

    it('SC-UKV-2107 — у строк-превью чата с ассистентом новый вход побеждает старый', (): void => {
        const fixture: ComponentFixture<RtAiChatComponent> = createRtFixture(
            RtAiChatComponent,
            { threads: [], fullScreen: true, emptyPreviewIcons: ['star'], emptyPreviewGlyphs: ['pets'] },
            { providers: MAP_FIRST }
        );

        expect(ligatures(fixture)).toContain('pets');
        expect(kitDrawings(fixture)).not.toContain('#rt-icon-star');
    });
});
