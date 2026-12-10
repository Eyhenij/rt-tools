import { ChangeDetectionStrategy, Component, inject, Signal } from '@angular/core';
import { BreakpointsService, rtKitLabel, RtIconButtonComponent } from '@rt-tools/ui-kit-v2';

import { SUPPORT_LABEL_PROVIDERS } from './kc-support-texts';
import { KcSupportStore } from './kc-support.store';

const BEM_BLOCK: string = 'rt-kc-support-button';

/** The headset in the first row of the card: on a narrow screen the chat opens from it. */
@Component({
    selector: 'rt-kc-support-button',
    imports: [RtIconButtonComponent],
    templateUrl: './rt-kc-support-button.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [SUPPORT_LABEL_PROVIDERS],
    host: { class: BEM_BLOCK },
})
export class RtKcSupportButtonComponent {
    protected readonly store: KcSupportStore = inject(KcSupportStore);
    protected readonly narrow: Signal<boolean> = inject(BreakpointsService).belowNarrow;
    protected readonly label: Signal<string> = rtKitLabel('chatWidgetOpen');
}
