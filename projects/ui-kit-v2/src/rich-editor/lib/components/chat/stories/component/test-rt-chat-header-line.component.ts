import { ChangeDetectionStrategy, Component } from '@angular/core';

import { RtIconButtonComponent } from '../../../../../../lib/components/icon-button/rt-icon-button.component';
import { RtTabDirective } from '../../../../../../lib/components/tabs/rt-tab.directive';
import { RtTabsComponent } from '../../../../../../lib/components/tabs/rt-tabs.component';
import { RtThreadListComponent } from '../../../../../../lib/components/thread-list/rt-thread-list.component';
import { RtThreadListRowDirective } from '../../../../../../lib/components/thread-list/rt-thread-list.directives';
import { IRtThreadList } from '../../../../../../lib/components/thread-list/rt-thread-list.model';
import { RtWorkspaceComponent } from '../../../../../../lib/components/workspace/rt-workspace.component';
import {
    RtWorkspaceAsideDirective,
    RtWorkspaceCenterDirective,
    RtWorkspaceListDirective,
} from '../../../../../../lib/components/workspace/rt-workspace.directives';
import { RtChatHeaderActionsDirective } from '../../rt-chat-states.directive';
import { RtChatComponent } from '../../rt-chat.component';
import { IRtChat } from '../../rt-chat.model';

/**
 * Рабочее место со списком и разговором дважды: с подписью под именем и без неё.
 *
 * В пакет не уезжает: `tsconfig.lib.json` исключает папки историй.
 */
@Component({
    selector: 'app-chat-header-line',
    templateUrl: './test-rt-chat-header-line.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // components
        RtChatComponent,
        RtChatHeaderActionsDirective,
        RtIconButtonComponent,
        RtTabDirective,
        RtTabsComponent,
        RtThreadListComponent,
        RtThreadListRowDirective,
        RtWorkspaceAsideDirective,
        RtWorkspaceCenterDirective,
        RtWorkspaceComponent,
        RtWorkspaceListDirective,
    ],
})
export class TestRtChatHeaderLineComponent {
    public readonly subtitles: readonly string[] = ['WhatsApp · +66 81 234 5678', ''];

    public readonly rows: ReadonlyArray<IRtThreadList.Row & { readonly title: string }> = [
        { id: 12, hasUnread: false, title: '№12 Анна Смирнова' },
        { id: 11, hasUnread: false, title: '№11 Kim Minjun' },
    ];

    public readonly messages: readonly IRtChat.Message[] = [
        { id: 1, author: 'Анна', own: false, text: 'Добрый день!', createdAt: '2026-03-15T10:00:00Z', dateLabel: '12:58' },
    ];
}
