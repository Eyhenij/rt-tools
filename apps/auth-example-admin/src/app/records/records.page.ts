import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, Signal, signal, viewChild, WritableSignal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { RtAuthService, RtIfPermissionDirective } from '@rt-tools/auth-angular';
import { ICaller } from '@rt-tools/auth-contract';
import { BlockDirective, ElemDirective } from '@rt-tools/core';
import {
    RtButtonDirective,
    RtDetailRowComponent,
    RtEmptyStateComponent,
    RtIconButtonComponent,
    RtInputComponent,
    RtMessageComponent,
} from '@rt-tools/ui-kit-v2';
import { IRtChat, RtChatComponent, RtChatComposerBarDirective, RtChatComposerToolsDirective } from '@rt-tools/ui-kit-v2/rich-editor';
import { catchError, concatMap, EMPTY, Observable, Subject, switchMap, tap } from 'rxjs';

import { RecordsApiService } from './records-api.service';
import { accountLines, IRecordLine, refusalText } from './records.logic';

const BEM_BLOCK: string = 'example-records';
const READY_REPLY: string = 'Thank you for writing. We will answer today.';
const SCHEDULED_LABEL: string = 'Goes out on 8 November at 10:00';

/**
 * The records page: the list for a reader, the form of a new record for an editor, the exit.
 *
 * The form is hidden from a person without the right to write; the server refuses such a call by
 * itself, and its refusal is shown above the list in words.
 */
@Component({
    selector: 'example-records',
    templateUrl: './records.page.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        // angular
        ReactiveFormsModule,

        // rt-tools
        BlockDirective,
        ElemDirective,

        // directives
        RtButtonDirective,
        RtIfPermissionDirective,

        // components
        RtChatComponent,
        RtChatComposerBarDirective,
        RtChatComposerToolsDirective,
        RtDetailRowComponent,
        RtEmptyStateComponent,
        RtIconButtonComponent,
        RtInputComponent,
        RtMessageComponent,
    ],
    host: { class: BEM_BLOCK },
})
export class RecordsPage {
    readonly #auth: RtAuthService = inject(RtAuthService);
    readonly #api: RecordsApiService = inject(RecordsApiService);
    readonly #destroyRef: DestroyRef = inject(DestroyRef);
    readonly #loadSource: Subject<void> = new Subject<void>();
    readonly #createSource: Subject<string> = new Subject<string>();

    protected readonly chat: Signal<RtChatComponent | undefined> = viewChild(RtChatComponent);
    protected readonly messages: readonly IRtChat.Message[] = [
        { id: 1, author: 'Guest', own: false, text: 'Can I check out at two?', createdAt: new Date().toISOString() },
        {
            id: 2,
            author: 'You',
            own: true,
            text: 'Yes, a late check-out is confirmed.',
            createdAt: new Date().toISOString(),
            dateLabel: SCHEDULED_LABEL,
            // Часы на месте статуса отложенного ответа — значок строкой, как вход `glyph` значка кита.
            dateGlyph: 'clock',
        },
    ];
    protected readonly draftPreview: WritableSignal<string> = signal<string>('');
    protected readonly records: WritableSignal<readonly IRecordLine[]> = signal<readonly IRecordLine[]>([]);
    protected readonly refusal: WritableSignal<string | null> = signal<string | null>(null);
    protected readonly form: FormGroup<{ title: FormControl<string> }> = new FormGroup({
        title: new FormControl<string>('', { nonNullable: true }),
    });
    protected readonly canRead: Signal<boolean> = computed((): boolean => this.#auth.meets({ every: ['example:read'] }));
    protected readonly personName: Signal<string> = computed((): string => {
        const caller: ICaller | null = this.#auth.caller();
        return caller?.name ?? caller?.email ?? '';
    });
    protected readonly account: Signal<string> = computed((): string => {
        const caller: ICaller | null = this.#auth.caller();
        return accountLines(caller?.name ?? null, caller?.email ?? null);
    });

    constructor() {
        this.#loadSource
            .pipe(
                switchMap((): Observable<IRecordLine[]> => this.#api.list().pipe(catchError((error: unknown) => this.#refused(error)))),
                takeUntilDestroyed(this.#destroyRef)
            )
            .subscribe((records: IRecordLine[]): void => this.records.set(records));

        this.#createSource
            .pipe(
                concatMap((title: string): Observable<IRecordLine> =>
                    this.#api.create(title).pipe(catchError((error: unknown) => this.#refused(error)))
                ),
                tap((): void => this.form.reset()),
                takeUntilDestroyed(this.#destroyRef)
            )
            .subscribe((): void => this.#loadSource.next());

        if (this.canRead()) {
            this.#loadSource.next();
        }
    }

    protected reload(): void {
        this.refusal.set(null);
        this.#loadSource.next();
    }

    protected create(): void {
        this.refusal.set(null);
        this.#createSource.next(this.form.controls.title.value);
    }

    /** The ready reply stands in the reply field: the person reads it and sends it themselves. */
    protected insertReply(): void {
        this.chat()?.setDraft(READY_REPLY);
    }

    /** The bar above the field repeats what the person typed: the page reads the field, it does not hold it. */
    protected showDraft(): void {
        this.draftPreview.set(this.chat()?.draftText() ?? '');
    }

    protected signOut(): void {
        void this.#auth.logout();
    }

    #refused(error: unknown): Observable<never> {
        this.refusal.set(refusalText(error instanceof HttpErrorResponse ? error.status : 0));
        return EMPTY;
    }
}
