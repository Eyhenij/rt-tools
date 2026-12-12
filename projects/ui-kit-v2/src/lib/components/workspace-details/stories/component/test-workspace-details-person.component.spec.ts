import { ComponentFixture } from '@angular/core/testing';

import { createRtFixture, qa } from '../../../../../testing/rt-kit-testing';
import { TestWorkspaceDetailsPersonComponent } from './test-workspace-details-person.component';

describe('TestWorkspaceDetailsPersonComponent', (): void => {
    it('рисует карточку человека в витрине', (): void => {
        const fixture: ComponentFixture<TestWorkspaceDetailsPersonComponent> = createRtFixture(TestWorkspaceDetailsPersonComponent, {
            name: 'Анна Смирнова',
            contact: 'anna@example.com',
        });

        expect(qa(fixture, 'story-person')).not.toBeNull();
    });
});
