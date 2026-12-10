# The support chat of the entry screens — where the rules are carried out

The first column is the rule verbatim, as it is written in the "Rules" section of the spec. A rule
without a line and a line without a rule is a divergence.

- **A page whose realm has no service address or no key of the robot check shows no chat and sends no request.** — `projects/auth-keycloak-theme/src/login/support/kc-support-settings.ts:supportSettingsOf`, asked at `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts:chat`. The properties are declared at `projects/auth-keycloak-theme/package.json:environmentVariables`
- **Each realm names its own support service and its own key of the robot check.** — `projects/auth-keycloak-theme/src/login/kc-realm-entry.ts:realmEntryOf`. The address is checked at `projects/auth-keycloak-theme/src/login/support/kc-support-settings.ts:serviceAddressOf`
- **The sign-in page and the registration page carry the chat, and no other page does.** — `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.ts:CHAT_PAGES`
- **The chat arrives as a piece of the build of its own, and only where it is set.** — `projects/auth-keycloak-theme/src/login/shell/rt-kc-root.component.html:defer`
- **On a wide screen the chat stands in the bottom right corner of the window under a round button with a headset.** — `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts:narrow`, given to the kit widget at `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.html:launcher`
- **On a narrow screen a headset icon in the first row of the card opens the chat over the whole screen.** — `projects/auth-keycloak-theme/src/login/support/rt-kc-support-button.component.ts:RtKcSupportButtonComponent`
- **An unread reply puts a mark on the button that opens the chat.** — `projects/auth-keycloak-theme/src/login/support/kc-support.model.ts:supportUnreadOf`. The conversation is marked read at `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts:#markRead`
- **The first letter opens a conversation, and the window shows it.** — `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts:sendLetter`
- **A first letter that did not go out stays in the form, with the reason beside it.** — `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts:#letterRefused`
- **A browser that already holds a conversation shows it in place of the form.** — `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts:start`, shown at `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts:view`
- **A reply appears without a reload, and a broken feed comes back by itself.** — `projects/auth-keycloak-theme/src/login/support/kc-support-feed.ts:KcSupportFeed`. The frames are put together at `projects/auth-keycloak-theme/src/login/support/kc-support-frames.ts:KcSupportFrames`, and the silence is measured at `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts:FEED_SILENCE_MS`
- **A message that did not go out stays in the conversation, and the person sends it again.** — `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts:resend`. The same message is told at `projects/auth-keycloak-theme/src/login/support/kc-support.model.ts:withFresh`
- **A conversation the service no longer gives to the browser returns the form.** — `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts:#forget`
- **The plate above the form calls the person who wrote before to sign in.** — `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts:signIn`
- **A person with an unconfirmed address sees the plate about it above the conversation and writes on.** — `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts:confirmEmail`
- **A conversation that did not load shows a refusal with «try again», and the entry works on.** — `projects/auth-keycloak-theme/src/login/support/kc-support-api.ts:CALL_LIMIT_MS`, shown at `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts:view`
- **The chat speaks the language of the page.** — `projects/auth-keycloak-theme/src/login/support/kc-support-texts.ts:SUPPORT_LABEL_PROVIDERS`. The texts of the theme are at `projects/auth-keycloak-theme/src/login/support/kc-support-texts.ts:supportTextsOf`
- **The robot check is drawn when the window opens for the first time.** — `projects/auth-keycloak-theme/src/login/support/rt-kc-support.component.ts:opened`
- **A robot check serves one letter, and one that did not load or pass says so beside the form.** — `projects/auth-keycloak-theme/src/login/support/rt-kc-support-captcha.component.ts:RtKcSupportCaptchaComponent`. The script is loaded at `projects/auth-keycloak-theme/src/login/support/kc-turnstile.ts:whenTurnstileReady`, and the token is spent at `projects/auth-keycloak-theme/src/login/support/kc-support.store.ts:renewCaptcha`
- **The security policy of the realm lets the frame of the robot check in.** — `deploy/auth/realm/rt.json:contentSecurityPolicy`
- **Webvisor does not record the chat.** — `projects/auth-keycloak-theme/src/login/kc-counters.ts:PRIVATE_NODES`
