import { ApplicationRef, ComponentRef, provideZonelessChangeDetection, Type } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { getDefaultPageComponent } from '@keycloakify/angular/login';
import { UserProfileFormFieldsComponent } from '@keycloakify/angular/login/components/user-profile-form-fields';
import { provideKeycloakifyAngular } from '@keycloakify/angular/login/providers/keycloakify-angular';
import { TemplateComponent } from '@keycloakify/angular/login/template';

import { themeAppConfig } from './login/kc-app.config';
import { startCounters } from './login/kc-counters';
import { TKcContext } from './login/kc-context';
import { getI18n, TKcMessages } from './login/kc-i18n';
import { isOperatorMachine } from './login/kc-operator-machine';
import { themePageOf } from './login/kc-pages';
import { placeStandardRoot } from './login/kc-standard-root';
import { RtKcRootComponent } from './login/shell/rt-kc-root.component';

/** A page the theme does not draw itself keeps the standard Keycloakify layout and its styles. */
async function startStandard(context: TKcContext): Promise<void> {
    const page: Type<unknown> = await getDefaultPageComponent(context.pageId);
    placeStandardRoot(document);
    const application: ApplicationRef = await bootstrapApplication(TemplateComponent, {
        providers: [
            provideZonelessChangeDetection(),
            provideKeycloakifyAngular({ getI18n, kcContext: context, doUseDefaultCss: true, doMakeUserConfirmPassword: true, classes: {} }),
        ],
    });
    application.components.forEach((component: ComponentRef<unknown>): void => {
        component.setInput('page', page);
        component.setInput('userProfileFormFields', UserProfileFormFieldsComponent);
    });
}

/** The page draws in the locale Keycloak chose, so the messages of that locale are loaded first. */
async function startTheme(context: TKcContext, page: Type<unknown>): Promise<void> {
    const loaded: ReturnType<typeof getI18n> = getI18n({ kcContext: context });
    const current: TKcMessages = (await loaded.prI18n_currentLanguage) ?? loaded.i18n;
    await bootstrapApplication(RtKcRootComponent, themeAppConfig(context, current, page, window.location.search));
}

// Outside Keycloak there is no context and nothing to draw.
const context: TKcContext | undefined = window.kcContext;
if (context !== undefined) {
    // Asked before the page is drawn: the flag stores its key even when the drawing fails.
    const operator: boolean = isOperatorMachine(window);
    const page: Type<unknown> | null = themePageOf(context.pageId);
    const started: Promise<void> = page === null ? startStandard(context) : startTheme(context, page);
    // The counters load after the page is drawn, on the theme pages and the standard ones alike.
    void started.then((): void =>
        startCounters(window, {
            properties: context.properties,
            realm: context.realm.name,
            templateId: context.pageId,
            standard: page === null,
            operator,
        })
    );
}
