import { afterNextRender, ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { RtAsideService } from '../../../aside/rt-aside.service';
import { TestRtServiceBlockPanelComponent } from './test-service-block-panel.component';

/**
 * Демонстрационная обёртка для витрины: панель подключения службы на телефоне. Её открывает служба
 * кита, как в приложении, поэтому панель стоит шторкой. В пакет обёртка не уезжает.
 */
@Component({
    selector: 'app-service-block-panel-sheet',
    template: '',
    styles: ':host { display: block; min-height: 100dvh; }',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TestRtServiceBlockPanelSheetComponent {
    readonly #aside: RtAsideService = inject(RtAsideService);

    constructor() {
        afterNextRender((): void => {
            this.#aside.open(TestRtServiceBlockPanelComponent, { position: 'right' });
        });
    }
}
