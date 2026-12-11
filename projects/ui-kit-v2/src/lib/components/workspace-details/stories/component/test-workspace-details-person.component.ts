import { ChangeDetectionStrategy, Component, computed, input, InputSignal, Signal } from '@angular/core';

import { RtWorkspaceDetailsComponent } from '../../rt-workspace-details.component';
import { IRtWorkspaceDetails } from '../../rt-workspace-details.model';

/**
 * Карточка человека ширины макета. Высоту держит содержимое: кадр макета кончается под ним.
 * В пакет обёртка не уезжает.
 */
@Component({
    selector: 'app-workspace-details-person',
    templateUrl: './test-workspace-details-person.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // components
        RtWorkspaceDetailsComponent,
    ],
})
export class TestRtWorkspaceDetailsPersonComponent {
    protected readonly profile: Signal<IRtWorkspaceDetails.Profile> = computed((): IRtWorkspaceDetails.Profile => ({
        sign: { glyph: 'globe', label: 'Сайт' },
        name: this.name(),
        contact: this.contact(),
    }));

    public readonly name: InputSignal<string> = input<string>('');
    public readonly contact: InputSignal<string> = input<string>('');
    public readonly rows: InputSignal<readonly IRtWorkspaceDetails.Row[]> = input<readonly IRtWorkspaceDetails.Row[]>([]);
    public readonly notice: InputSignal<IRtWorkspaceDetails.Notice | null> = input<IRtWorkspaceDetails.Notice | null>(null);
    public readonly actions: InputSignal<readonly IRtWorkspaceDetails.Action[]> = input<readonly IRtWorkspaceDetails.Action[]>([]);
}
