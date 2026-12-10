import { afterNextRender, ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { RtAsideService } from '../../../aside/rt-aside.service';
import { TestRtServiceBlockPanelComponent } from './test-service-block-panel.component';

/** Блок обёртки на её узле: пустая страница под панелью во всю высоту окна. */
const BEM_BLOCK: string = 'app-service-block-panel-sheet';

/**
 * Демонстрационная обёртка для витрины: панель подключения службы на телефоне. Её открывает служба
 * кита, как в приложении, поэтому панель стоит шторкой. В пакет обёртка не уезжает.
 */
@Component({
    selector: 'app-service-block-panel-sheet',
    templateUrl: './test-rt-service-block-panel-sheet.component.html',
    styleUrl: './test-rt-service-block-panel-sheet.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: BEM_BLOCK,
    },
})
export class TestRtServiceBlockPanelSheetComponent {
    readonly #aside: RtAsideService = inject(RtAsideService);

    constructor() {
        afterNextRender((): void => {
            this.#aside.open(TestRtServiceBlockPanelComponent, { position: 'right' });
        });
    }
}
