# The entry screens of the module — where the rules are carried out

The first column is the rule verbatim, as it is written in the "Rules" section of the spec. A rule
without a line and a line without a rule is a divergence.

- **The theme draws its own pages with the second kit, and every other page with the standard Keycloakify layout.** — `projects/auth-keycloak-theme/src/login/kc-pages.ts:themePageOf`
- **A page form is sent to the action address by a plain submit, with the field names of the standard theme.** — `projects/auth-keycloak-theme/src/login/kc-form.ts:holdInvalidSubmit`
- **A form with an empty required field is not sent.** — `projects/auth-keycloak-theme/src/login/kc-form.ts:holdInvalidSubmit`
- **The texts of a page are the Keycloak messages in the page locale, and the kit labels follow it.** — `projects/auth-keycloak-theme/src/login/kc-kit-labels.ts:kitTranslatorFor`
- **A Keycloak message is shown as plain text, its HTML entities turned into characters.** — `projects/auth-keycloak-theme/src/login/kc-i18n.ts:plainMessage`
- **Every field of a form keeps the line for its error, so an error does not move the form.** — `projects/auth-keycloak-theme/src/login/pages/login/rt-kc-login.component.html:reserveHintSpace`
- **The fields and the buttons of the forms are of the large size.** — `projects/auth-keycloak-theme/src/login/pages/login/rt-kc-login.component.html:size`
- **An empty login field that takes an address shows the example `name@example.com`.** — `projects/auth-keycloak-theme/src/login/kc-form.ts:loginPlaceholder`
- **A login field that takes only a name has no placeholder.** — `projects/auth-keycloak-theme/src/login/kc-form.ts:loginPlaceholder`
- **A password field asks for the password inside it, and a confirmation field asks to repeat it.** — `projects/auth-keycloak-theme/src/login/kc-i18n.ts:rtPasswordPlaceholder`. The confirmation reads `projects/auth-keycloak-theme/src/login/kc-i18n.ts:rtPasswordConfirmPlaceholder`; the new password page reads `projects/auth-keycloak-theme/src/login/kc-i18n.ts:rtPasswordNewPlaceholder` and `projects/auth-keycloak-theme/src/login/kc-i18n.ts:rtPasswordNewConfirmPlaceholder`
- **The language is chosen from a drop-down list, and a choice opens the page in that language.** — `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts:switchLocale`
- **The card of a page has an outline and a shadow.** — `projects/auth-keycloak-theme/src/styles.scss:login__card`
- **Behind the card the kit's dot field drifts over a soft radial gradient.** — `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.html:rt-dot-field`. The gradient stands at `projects/auth-keycloak-theme/src/styles.scss:radial-gradient`
- **The card is glass: a semi-transparent background with a blur of what lies behind it.** — `projects/auth-keycloak-theme/src/styles.scss:backdrop-filter`
- **On a wide screen the language list and the theme switch stand in the top right corner of the window, on a glass pad of their own.** — `projects/auth-keycloak-theme/src/styles.scss:login__chrome`. The block stands beside the card at `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.html:kc-chrome`
- **On a narrow screen the language list and the theme switch stand in the first row of the card, on its right edge.** — `projects/auth-keycloak-theme/src/styles.scss:grid-area`
- **The language list keeps one width for every language.** — `projects/auth-keycloak-theme/src/styles.scss:login__locales`
- **Every language in the list is named by its own name in itself, with a capital letter.** — `projects/auth-keycloak-theme/src/login/kc-language-name.ts:languageNameOf`, called at `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts:languageNameOf`
- **The links between the entry pages carry the language a person chose in the list.** — `projects/auth-keycloak-theme/src/login/kc-locale-links.ts:withLocaleLinks`, the choice read by `projects/auth-keycloak-theme/src/login/kc-locale-links.ts:isLocaleChosen`, called at `projects/auth-keycloak-theme/src/login/kc-app.config.ts:isLocaleChosen`
- **A link back to the sign-in or to the application is plain text without a chevron.** — `projects/auth-keycloak-theme/src/login/kc-i18n.ts:backLinkText`
- **A link forward to the next step is plain text without a chevron.** — `projects/auth-keycloak-theme/src/login/kc-i18n.ts:backLinkText`. The link stands at `projects/auth-keycloak-theme/src/login/pages/info/rt-kc-info.component.ts:proceedWithAction`
- **A message page at the end of a flow leads back to the application when its client has an address.** — `projects/auth-keycloak-theme/src/login/pages/info/rt-kc-info.component.ts:backToApplication`
- **The text of the address confirmation stands on the axis of the card, in balanced lines.** — `projects/auth-keycloak-theme/src/styles.scss:text-wrap`
- **The logout page says that leaving signs out of every application of the browser, on the axis of the card.** — `projects/auth-keycloak-theme/src/login/kc-i18n.ts:rtLogoutConfirmText`, read at `projects/auth-keycloak-theme/src/login/pages/logout-confirm/rt-kc-logout-confirm.component.ts:question`; the axis at `projects/auth-keycloak-theme/src/login/pages/logout-confirm/rt-kc-logout-confirm.component.html:centered`
- **An address in a page text breaks only at its `@`.** — `projects/auth-keycloak-theme/src/login/kc-address-text.ts:addressTextOf`, called at `projects/auth-keycloak-theme/src/login/pages/verify-email/rt-kc-verify-email.component.ts:sent`; the pieces stay whole at `projects/auth-keycloak-theme/src/styles.scss:login__address`
- **The reCAPTCHA widget stands without the frame Google draws around it.** — `projects/auth-keycloak-theme/src/styles.scss:clip-path`
- **A page the theme does not draw starts the standard layout in a root of its own.** — `projects/auth-keycloak-theme/src/login/kc-standard-root.ts:placeStandardRoot`
- **Under the new password and its confirmation the page lists every requirement of the realm password policy.** — `projects/auth-keycloak-theme/src/login/kc-password-rules.ts:passwordRulesOf`. The list stands at `projects/auth-keycloak-theme/src/login/pages/update-password/rt-kc-update-password.component.html:kc-password-rules`
- **A requirement the typed password meets is marked as met while the person types.** — `projects/auth-keycloak-theme/src/login/kc-password-rules.ts:passwordRuleMet`
- **A message Keycloak puts on a page is shown above the form in the colour of its kind.** — `projects/auth-keycloak-theme/src/login/message/rt-kc-message.component.ts:SEVERITY`
- **Every provider of the realm gets a button, and Google and Apple get their own marks.** — `projects/auth-keycloak-theme/src/login/kc-providers.ts:providerButtonsOf`
- **A provider mark is a picture of the theme, not a kit icon.** — `projects/auth-keycloak-theme/src/styles.scss:login__provider--google`. The pictures lie at `projects/auth-keycloak-theme/src/login/brand/google.svg`
- **The card head shows the realm logo when the HTML display name of the realm holds one.** — `projects/auth-keycloak-theme/src/login/kc-realm-logo.ts:realmLogoOf`
- **The viewport keeps a 20 pixel gap above and below the card.** — `projects/auth-keycloak-theme/src/styles.scss:padding-block`
- **The registration page asks for the address, the password and its confirmation.** — `projects/auth-keycloak-theme/src/login/pages/register/rt-kc-register.component.ts:RtKcRegisterComponent`. The list reads `projects/auth-keycloak-theme/src/login/kc-password-rules.ts:registrationRulesOf`
- **An error Keycloak puts on a field stands under that field.** — `projects/auth-keycloak-theme/src/login/kc-form.ts:refusedValue`
- **The registration form checks the address and the match of the two passwords before the submit.** — `projects/auth-keycloak-theme/src/login/kc-form.ts:sameValueAs`
- **The frame of a theme page loads every script Keycloak lists for the page, after the first draw.** — `projects/auth-keycloak-theme/src/login/kc-page-scripts.ts:loadPageScripts`. The frame calls it at `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts:afterNextRender`
- **The registration form draws the reCAPTCHA widget above the submit button when the realm requires a visible one.** — `projects/auth-keycloak-theme/src/login/kc-recaptcha.ts:recaptchaSiteKeyOf`, called at `projects/auth-keycloak-theme/src/login/pages/register/rt-kc-register.component.ts:recaptchaSiteKey`. The block stands at `projects/auth-keycloak-theme/src/login/pages/register/rt-kc-register.component.html:kc-recaptcha`, the place and the scale at `projects/auth-keycloak-theme/src/styles.scss:login__captcha-slot`
- **The reCAPTCHA widget takes the scheme of the page theme and is drawn anew when the theme switches.** — `projects/auth-keycloak-theme/src/login/kc-recaptcha.ts:drawRecaptcha`. The scheme is read at `projects/auth-keycloak-theme/src/login/pages/register/rt-kc-register.component.ts:isDark`, a ticked widget is kept at `projects/auth-keycloak-theme/src/login/pages/register/rt-kc-register.component.ts:getResponse`
- **The page waits for the Google script only while it draws the widget.** — `projects/auth-keycloak-theme/src/login/kc-recaptcha.ts:whenRecaptchaReady`. The page stops the wait at `projects/auth-keycloak-theme/src/login/pages/register/rt-kc-register.component.ts:onDestroy`
- **The dark theme follows the system until the person switches it on the page.** — `projects/auth-keycloak-theme/src/login/kc-app.config.ts:themeAppConfig`
- **The stand realm uses the theme, and the raising command builds it first.** — `deploy/auth/realm/rt.json:loginTheme`
- **Every built file of the theme carries a hash of its content in its name.** — `projects/auth-keycloak-theme/project.json:outputHashing`
