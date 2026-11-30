#!/usr/bin/env python3
"""Область административного API для служебных клиентов, которые его зовут.

    python3 /opt/auth/admin-scope.py            называет клиентов, ничего не меняет
    python3 /opt/auth/admin-scope.py --apply    выдаёт область и спрашивает API токеном клиента

С Keycloak 26.8.2 административный API отвечает 401 токену без области `kc-admin-api`, а по
умолчанию она есть только у `admin-cli` и `security-admin-console`. Нужна она клиенту, чья
служебная учётка держит роль этого API. Остальные служебные клиенты называются пропущенными;
клиент, который ходит в API одними тонкими разрешениями, называется доводом `--also область/клиент`.

Области и клиенты читаются у самого Keycloak, поэтому новый продукт не требует правки. Имена
печатаются в терминал узла: выкатка эту команду не зовёт, её журнал открыт. Секреты клиентов
берутся для одного запроса токена и не печатаются.
"""
import argparse
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

SCOPE = 'kc-admin-api'
PUBLIC_URL = 'https://auth.message-bus.dev'


def environment(path):
    pairs = {}
    with open(path, encoding='utf-8') as source:
        for line in source:
            name, found, value = line.strip().partition('=')
            if found and not name.startswith('#'):
                pairs[name] = value.strip().strip('"\'')
    return pairs


def call(method, url, token=None, form=None):
    headers = {'Authorization': 'Bearer ' + token} if token else {}
    data = urllib.parse.urlencode(form).encode() if form else None
    request = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            raw = response.read()
            return response.status, json.loads(raw) if raw else None
    except urllib.error.HTTPError as error:
        return error.code, None


class Keycloak:
    def __init__(self, url, user, password):
        self.url = url
        self.login = {'grant_type': 'password', 'client_id': 'admin-cli', 'username': user, 'password': password}

    def admin(self, method, path):
        # Токен на каждый запрос: токен администратора живёт минуту, длинный перечень его переживает.
        status, answer = call('POST', self.url + '/realms/master/protocol/openid-connect/token', form=self.login)
        if status != 200:
            sys.exit(f'admin-scope: администратор не получил токен: {status}')
        status, body = call(method, self.url + '/admin/realms' + path, answer['access_token'])
        if status >= 300:
            sys.exit(f'admin-scope: {method} /admin/realms{path} ответил {status}')
        return body

    def ask(self, realm, client, secret):
        """Коды, которыми административный API отвечает токену самого клиента."""
        status, answer = call(
            'POST',
            f'{self.url}/realms/{realm}/protocol/openid-connect/token',
            form={'grant_type': 'client_credentials', 'client_id': client, 'client_secret': secret},
        )
        if status != 200:
            return {'token': status}
        token = answer['access_token']
        return {
            name: call('GET', f'{self.url}/admin/realms/{realm}/{name}?max=1', token)[0]
            for name in ('users', 'clients')
        }


def holds_admin_role(keycloak, realm, client, containers):
    account = keycloak.admin('GET', f'/{realm}/clients/{client["id"]}/service-account-user')
    mappings = f'/{realm}/users/{account["id"]}/role-mappings'
    # `composite` отвечает действующими ролями: прямыми, составными и пришедшими от групп.
    if any(keycloak.admin('GET', f'{mappings}/clients/{c["id"]}/composite') for c in containers):
        return True
    if realm != 'master':
        return False
    return any(role['name'] == 'admin' for role in keycloak.admin('GET', f'{mappings}/realm/composite'))


def serve(keycloak, realm, client, scope, apply):
    """Строка о клиенте и признак отказа."""
    path = f'/{realm}/clients/{client["id"]}'
    if scope is None:
        return f'зовёт API; в области нет `{SCOPE}` — Keycloak старше 26.8.2', apply
    held = any(s['name'] == SCOPE for s in keycloak.admin('GET', f'{path}/default-client-scopes'))
    if not apply:
        return f'зовёт API; область {"есть" if held else "НЕ ВЫДАНА"}', False
    if not held:
        keycloak.admin('PUT', f'{path}/default-client-scopes/{scope["id"]}')
    secret = (keycloak.admin('GET', f'{path}/client-secret') or {}).get('value')
    answers = keycloak.ask(realm, client['clientId'], secret) if secret else {'secret': 'нет'}
    codes = ' '.join(f'{key}={value}' for key, value in answers.items())
    # 403 — ответ API: роли клиента не покрывают этот список. 401 отвергает сам токен.
    let_in = 'users' in answers and 401 not in answers.values()
    given = 'уже была' if held else 'выдана'
    return f'область {given}; {codes}; {"пущен" if let_in else "ОТКАЗ"}', not let_in


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--apply', action='store_true')
    parser.add_argument('--also', action='append', default=[], metavar='область/клиент')
    parser.add_argument('--env-file', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '.env.prod'))
    parser.add_argument('--url', default=PUBLIC_URL)
    options = parser.parse_args()
    env = environment(options.env_file)
    keycloak = Keycloak(options.url.rstrip('/'), env['KC_ADMIN_USER'], env['KC_ADMIN_PASSWORD'])

    seen = set()
    callers = 0
    refused = 0
    for realm in sorted(r['realm'] for r in keycloak.admin('GET', '')):
        clients = keycloak.admin('GET', f'/{realm}/clients?max=1000')
        containers = [
            c for c in clients
            if c['clientId'] == 'realm-management' or (realm == 'master' and c['clientId'].endswith('-realm'))
        ]
        scope = next((s for s in keycloak.admin('GET', f'/{realm}/client-scopes') if s['name'] == SCOPE), None)
        for client in sorted((c for c in clients if c.get('serviceAccountsEnabled')), key=lambda c: c['clientId']):
            name = f'{realm}/{client["clientId"]}'
            seen.add(name)
            if name not in options.also and not holds_admin_role(keycloak, realm, client, containers):
                print(f'{name}: роли административного API нет, пропущен')
                continue
            callers += 1
            line, failed = serve(keycloak, realm, client, scope, options.apply)
            print(f'{name}: {line}')
            refused += failed

    unknown = sorted(set(options.also) - seen)
    for name in unknown:
        print(f'{name}: такого служебного клиента нет')
    print(f'admin-scope: клиентов административного API {callers}, отказов {refused}')
    sys.exit(1 if refused or unknown else 0)


if __name__ == '__main__':
    main()
