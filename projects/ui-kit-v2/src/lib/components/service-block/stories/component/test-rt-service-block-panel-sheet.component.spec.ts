import { TestBed } from '@angular/core/testing';

import { provideRtKitTesting } from '../../../../../testing/rt-kit-testing';
import { RtAsideService } from '../../../aside/rt-aside.service';
import { TestRtServiceBlockPanelSheetComponent } from './test-rt-service-block-panel-sheet.component';
import { TestRtServiceBlockPanelComponent } from './test-service-block-panel.component';

describe('Обёртка витрины панели подключения службы', (): void => {
    it('открывает панель службой кита, справа, при первой отрисовке', (): void => {
        TestBed.configureTestingModule({ providers: [...provideRtKitTesting()] });
        const open: jest.SpyInstance = jest.spyOn(TestBed.inject(RtAsideService), 'open');

        TestBed.createComponent(TestRtServiceBlockPanelSheetComponent).detectChanges();

        expect(open).toHaveBeenCalledTimes(1);
        expect(open).toHaveBeenCalledWith(TestRtServiceBlockPanelComponent, { position: 'right' });
    });
});
