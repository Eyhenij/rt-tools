import { Meta, StoryObj } from '@storybook/angular';

import { storySnapshotSkip } from '../../../../../showcase';
import { ETestOperatorDeskDevice, TestOperatorDeskComponent } from './component/test-operator-desk.component';

/**
 * Рабочий стол оператора по набору «Workspace» макета: список разговоров, разговор и карточка
 * человека. На планшете и телефоне в середине стоит разговор или карточка — что из двух, говорит
 * приложение входом `narrowView`.
 *
 * Порог считается от ширины окна, поэтому каждое состояние — своя история со своим окном.
 */
export default {
    title: 'Organisms/Chat/Operator Desk',
    component: TestOperatorDeskComponent,
    parameters: { controls: { disable: true }, layout: 'fullscreen' },
} as Meta<TestOperatorDeskComponent>;

type TStory = StoryObj<TestOperatorDeskComponent>;

/** Планшет и телефон: окно витрины и окно снимка одной ширины. */
const TABLET: TStory = {
    globals: { viewport: { value: 'tablet' } },
    parameters: { snapshot: { fullPage: true, viewport: { width: 768, height: 738 } } },
};
const PHONE: TStory = {
    globals: { viewport: { value: 'phone' } },
    parameters: { snapshot: { fullPage: true, viewport: { width: 375, height: 760 } } },
};

/** Настольная ширина: три колонки. */
export const Desktop: TStory = {
    parameters: { snapshot: { fullPage: true, viewport: { width: 1440, height: 720 } } },
    args: { device: ETestOperatorDeskDevice.Desktop },
};

/** Планшет: список и разговор. */
export const TabletTalk: TStory = { ...TABLET, args: { device: ETestOperatorDeskDevice.Tablet, view: 'center' } };

/** Планшет: список и карточка человека на месте разговора. */
export const TabletDetails: TStory = { ...TABLET, args: { device: ETestOperatorDeskDevice.Tablet, view: 'aside' } };

/** Телефон: один разговор. */
export const PhoneTalk: TStory = {
    ...PHONE,
    parameters: storySnapshotSkip(
        'на узком экране чат пишет полную дату, а фикстура ставит время от сегодняшнего дня: кадр менялся с каждым днём. Вернуть со своими часами — RT-4194'
    ),
    args: { device: ETestOperatorDeskDevice.Phone, view: 'center' },
};

/** Телефон: карточка человека на месте разговора. */
export const PhoneDetails: TStory = { ...PHONE, args: { device: ETestOperatorDeskDevice.Phone, view: 'aside' } };
