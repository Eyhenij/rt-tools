import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, qa } from '../../../../../../testing/rt-kit-testing';
import { ETestOperatorDeskDevice, TestOperatorDeskComponent } from './test-operator-desk.component';

describe('TestOperatorDeskComponent', (): void => {
    it('рисует рабочий стол оператора в витрине', (): void => {
        const fixture: ComponentFixture<TestOperatorDeskComponent> = createRtFixture(TestOperatorDeskComponent, {
            device: ETestOperatorDeskDevice.Desktop,
        });

        expect(qa(fixture, 'story-desk')).not.toBeNull();
    });
});
