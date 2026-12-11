# Scenarios — the counters of the entry screens

The identifier goes at the start of the test title, followed by a dash. While a scenario is not
covered, it carries the mark "Not covered" with a reason.

### SC-AUTH-108 — an empty or malformed number loads no counter

Given a page whose theme properties hold no number, an empty one or a malformed one
When the page is drawn
Then no tag script and no counter queue is added to it

### SC-AUTH-109 — the GA4 queue holds the calls the tag reads

Given a page with the GA4 number set
When the page is drawn
Then the queue holds `arguments` objects, the config carries the page id — the template name
without `.ftl` — and the tag script is added once

### SC-AUTH-110 — Metrika starts with Webvisor and sends the hit of the page

Given a page with the Metrika number set
When the page is drawn
Then Metrika is started with Webvisor, the hit carries the page address, title and id, the tag
script is added once, and every field of the page carries `ym-disable-keys`

### SC-AUTH-111 — a form that leaves the page sends the event without a field value

Given a page with both numbers set and a filled form
When the form is submitted
Then both counters get `auth_form_submit` with the page id, and no field value is in any call

### SC-AUTH-112 — a form held as invalid sends no event

Given a page with a counter number set and a form the page holds as invalid
When the form is submitted
Then the counter gets no event

### SC-AUTH-113 — the address loses the action token and the login hint

Given a page opened by an address with `key` and `login_hint` in its query, or a page whose link
leads to such an address — the «proceed» link of a mail page
When a counter starts
Then the address in the history, in the hit and in the link markup has neither, the other
parameters stay, a click on the link still goes to the full address, and the inline script with the
page context is gone from the markup

### SC-AUTH-114 — the nodes that show a person are hidden from Webvisor

Given a page that shows a person's address or name as text — the confirmation page, a message
page, a standard page with an alert — or a node with such text the page draws after the counters
start
When a counter starts
Then every node with that text stands inside a node with `ym-hide-content`, and on a theme page
the others do not; a standard page has its whole body hidden

### SC-AUTH-115 — the typed address and password stay out of the page markup

Given the login page, or a standard page that fills a field from the context
When the person types the address and the password, or the page fills the field
Then neither stands in the markup of the page, and the form still sends the value

### SC-AUTH-116 — each realm takes its own pair of numbers

Given a node whose property holds pairs for several realms
When a page of one realm is drawn
Then it loads the counters of its own pair only, and a page of a realm without an entry or with
a malformed entry loads no counter

### SC-AUTH-117 — the entry page lets the Metrika frame in

Given the entry page of the realm `rt`
When Keycloak answers with it
Then the security policy lets in the frames of `https://mc.yandex.ru` and of the robot check of the
support chat next to its own, no others, and the other security headers keep their values

### SC-AUTH-124 — the flag in the address marks an operator's machine and stores the key

Given a page with counter numbers, opened by an address with `vm_operator=1`
When the page starts
Then it loads no counter tag, adds no queue and no mark, and the browser storage holds
`vm.analytics.operator-machine` = `true`; the flag leaves the address and the other parameters
stay; the next page without the flag loads no counter either; a storage that refuses the write
leaves this page without counters all the same

### SC-AUTH-125 — the stored key marks an operator's machine

Given a page with counter numbers and `vm.analytics.operator-machine` = `true` in the browser storage
When the page starts
Then it loads no counter tag; any other stored value marks nothing

### SC-AUTH-126 — the cookie of the admin marks an operator's machine

Given a page with counter numbers and the cookie `vm_operator_machine=1` among other cookies
When the page starts
Then it loads no counter tag and stores no key; another value or a cookie of a like name marks
nothing

### SC-AUTH-127 — a page without the flag, the key and the cookie loads its counters

Given a page with counter numbers and none of the three marks, with a working storage or one that
refuses the read
When the page starts
Then it is no operator page, and its counters load as before

### SC-AUTH-128 — the internal key of the admin does not stop the counters

Given a page with counter numbers and `vm.analytics.internal` = `true` in the browser storage
When the page starts
Then both counter tags load
