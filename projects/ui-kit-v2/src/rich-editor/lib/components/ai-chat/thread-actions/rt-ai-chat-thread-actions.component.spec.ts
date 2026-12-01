import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, qa } from '../../../../../testing/rt-kit-testing';
import { RtAiChatThreadActionsComponent } from './rt-ai-chat-thread-actions.component';

/** Открывает «More actions» и отдаёт подписи пунктов: панель меню живёт в оверлее CDK. */
function openMenu(fixture: ComponentFixture<RtAiChatThreadActionsComponent>): string[] {
    ((qa(fixture, 'ai-chat-thread-menu')?.nativeElement as HTMLElement).querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();

    return Array.from(document.querySelectorAll<HTMLElement>('[qa-dataid="menu-panel"] rt-menu-item')).map(
        (item: HTMLElement): string => item.textContent?.trim() ?? ''
    );
}

describe('RtAiChatThreadActionsComponent', (): void => {
    it('SC-UKV-782 — меню беседы держит «Copy ID» и удаление', (): void => {
        const fixture: ComponentFixture<RtAiChatThreadActionsComponent> = createRtFixture(RtAiChatThreadActionsComponent, { menu: true });

        expect(openMenu(fixture)).toEqual(['Copy ID', 'Delete']);
        expect(qa(fixture, 'ai-chat-delete-thread')).toBeNull();
    });

    it('SC-UKV-781 — без меню стоит кнопка удаления, и нажатие отдаёт remove', (): void => {
        const fixture: ComponentFixture<RtAiChatThreadActionsComponent> = createRtFixture(RtAiChatThreadActionsComponent, {});
        let removed: number = 0;
        fixture.componentInstance.remove.subscribe((): void => {
            removed += 1;
        });

        ((qa(fixture, 'ai-chat-delete-thread')?.nativeElement as HTMLElement).querySelector('button') as HTMLButtonElement).click();

        expect(removed).toBe(1);
        expect(qa(fixture, 'ai-chat-thread-menu')).toBeNull();
    });

    it('SC-UKV-2044 — неудаляемую беседу меню не удаляет, а без меню не рисуется ничего', (): void => {
        const menu: ComponentFixture<RtAiChatThreadActionsComponent> = createRtFixture(RtAiChatThreadActionsComponent, {
            menu: true,
            removable: false,
        });

        expect(openMenu(menu)).toEqual(['Copy ID']);

        const plain: ComponentFixture<RtAiChatThreadActionsComponent> = createRtFixture(RtAiChatThreadActionsComponent, {
            removable: false,
        });

        expect((plain.nativeElement as HTMLElement).children.length).toBe(0);
    });
});
