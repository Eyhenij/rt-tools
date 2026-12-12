import { IButton } from '@rt-tools/ui-kit-v2/core';
import { IRtConfirmPopover } from '@rt-tools/ui-kit-v2/confirm-popover';
import { TRtIconBy } from '@rt-tools/ui-kit-v2/icon';
import { IRtSelect } from '@rt-tools/ui-kit-v2/select';
import { IRtServiceLogo } from '@rt-tools/ui-kit-v2/service-logo';
import { IRtTag } from '@rt-tools/ui-kit-v2/tag';
import { IRtTimeline } from '@rt-tools/ui-kit-v2/timeline';

export namespace IRtWorkspaceDetails {
    /** Верх сведений о человеке: знак канала, имя и контакт по центру над строками */
    export interface Profile {
        sign: IRtServiceLogo.Item | null;
        name: string;
        contact: string;
    }

    /** Плашка под верхом карточки человека, над строками сведений */
    export interface Notice {
        severity: IRtTag.Severity;
        text: string;
    }

    export interface Row {
        label: string;
        value: string;
        agent?: boolean;
        /** Цвет метки для значения строки; без него значение рисуется текстом */
        tag?: IRtTag.Severity;
    }

    export interface AgentEdit {
        currentLabel: string;
        currentAgentId: number | null;
        options: ReadonlyArray<IRtSelect.Option<number>>;
        canEdit: boolean;
        editTooltip: string;
        cannotEditTooltip: string;
        loading: boolean;
        confirmText: string;
    }

    export interface MoneyRow {
        label: string;
        amount: number;
        format?: string;
        total?: boolean;
    }

    export interface Toggle {
        id: string;
        label: string;
        value: boolean;
        disabled?: boolean;
    }

    export interface ToggleChange {
        id: string;
        value: boolean;
    }

    export interface Transition {
        options: ReadonlyArray<IRtSelect.Option<string>>;
        loading: boolean;
        error: string | null;
        submitting: boolean;
        submitError: string | null;
        success: string | null;
        currentStageLabel: string | null;
        noTransitionsText: string;
    }

    export interface TransitionSubmit {
        stageKey: string;
        comment: string;
    }

    export interface Audit {
        steps: readonly IRtTimeline.Step[];
        loading: boolean;
        loadingMore: boolean;
        hasMore: boolean;
        error: string | null;
        emptyText: string;
    }

    export interface ActionConfirm {
        title: string;
        label: string;
        tone: IRtConfirmPopover.Tone;
        text: string;
    }

    /**
     * Действие подвала: значок задаётся `icon` или строкой `glyph`; строка сильнее, пустая снимает значок.
     * Поле `icon` устарело: метка `@deprecated` стоит у него в `TRtIconBy`, замена — `glyph`.
     */
    export type Action = TRtIconBy<string> & {
        id: string;
        label: string;
        theme?: IButton.Theme;
        appearance?: IButton.Appearance;
        loading?: boolean;
        disabled?: boolean;
        confirm?: ActionConfirm;
    };
}
