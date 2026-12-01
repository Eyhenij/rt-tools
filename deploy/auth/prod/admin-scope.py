#!/usr/bin/env python3
"""Область административного API для служебных клиентов, которые его зовут.

    python3 /opt/auth/admin-scope.py            называет клиентов, ничего не меняет
    python3 /opt/auth/admin-scope.py --ask      ещё спрашивает API токеном каждого клиента
    python3 /opt/auth/admin-scope.py --apply    выдаёт область и спрашивает API так же

Пока файла на узле нет — до первой выкатки — он идёт вводом, с этой машины:

    ssh auth 'cd /opt/auth && python3 - --ask' < deploy/auth/prod/admin-scope.py

С Keycloak 26.8.2 административный API отвечает 401 токену без области `kc-admin-api`, а по
умолчанию она есть только у `admin-cli` и `security-admin-console`. Нужна она клиенту, чья
служебная учётка держит роль этого API. Остальные служебные клиенты и выключенные называются
пропущенными; клиент, который ходит в API одними тонкими разрешениями, называется доводом
`--also область/клиент`.

Пущен тот, кому API ответил 200 или 403: 403 говорит, что роли клиента не покрывают список, а не
что отвергнут токен. Коды `--ask` до подъёма и `--apply` после него должны совпасть.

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
LET_IN = (200, 403)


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
    except (OSError, ValueError) as error:
        sys.exit(f'admin-scope: нет ответа Keycloak: {type(error).__name__}')


def part(name):
    """Имя области как часть адреса."""
    return urllib.parse.quote(name, safe='')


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
            f'{self.url}/realms/{part(realm)}/protocol/openid-connect/token',
            form={'grant_type': 'client_credentials', 'client_id': client, 'client_secret': secret},
        )
        if status != 200:
            return {'token': status}
        token = answer['access_token']
        return {
            name: call('GET', f'{self.url}/admin/realms/{part(realm)}/{name}?max=1', token)[0]
            for name in ('users', 'clients')
        }


def holds_admin_role(keycloak, realm, client, containers):
    account = keycloak.admin('GET', f'/{part(realm)}/clients/{client["id"]}/service-account-user')
    mappings = f'/{part(realm)}/users/{account["id"]}/role-mappings'
    # `composite` отвечает действующими ролями: прямыми, составными и пришедшими от групп.
    if any(keycloak.admin('GET', f'{mappings}/clients/{c["id"]}/composite') for c in containers):
        return True
    if realm != 'master':
        return False
    roles = keycloak.admin('GET', f'{mappings}/realm/composite')
    return any(role['name'] in ('admin', 'create-realm') for role in roles)


def holds(keycloak, path, kind, scope):
    return any(s['id'] == scope['id'] for s in keycloak.admin('GET', f'{path}/{kind}-client-scopes'))


def give(keycloak, path, scope):
    """Выдать область клиенту и убедиться, что она у него есть."""
    # Область, уже названную необязательной, Keycloak в список по умолчанию молча не переносит.
    if holds(keycloak, path, 'optional', scope):
        keycloak.admin('DELETE', f'{path}/optional-client-scopes/{scope["id"]}')
    keycloak.admin('PUT', f'{path}/default-client-scopes/{scope["id"]}')
    return holds(keycloak, path, 'default', scope)


def serve(keycloak, realm, client, scope, mode):
    """Строка о клиенте и признак отказа. `mode` — пустой, `ask` или `apply`."""
    path = f'/{part(realm)}/clients/{client["id"]}'
    held = scope is not None and holds(keycloak, path, 'default', scope)
    if scope is None:
        state = f'в области нет `{SCOPE}` — Keycloak старше 26.8.2'
        if mode == 'apply':
            return state, True
    elif held:
        state = 'область есть'
    elif mode == 'apply':
        if not give(keycloak, path, scope):
            return 'область не выдалась; ОТКАЗ', True
        state = 'область выдана'
    else:
        state = 'область НЕ ВЫДАНА'
    if not mode:
        return f'зовёт API; {state}', False
    secret = (keycloak.admin('GET', f'{path}/client-secret') or {}).get('value')
    if not secret:
        return f'{state}; API не спрошен: клиент входит не секретом; ОТКАЗ', True
    answers = keycloak.ask(realm, client['clientId'], secret)
    codes = ' '.join(f'{key}={value}' for key, value in answers.items())
    let_in = 'users' in answers and all(code in LET_IN for code in answers.values())
    return f'{state}; {codes}; {"пущен" if let_in else "ОТКАЗ"}', not let_in


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    modes = parser.add_mutually_exclusive_group()
    modes.add_argument('--ask', dest='mode', action='store_const', const='ask', default='')
    modes.add_argument('--apply', dest='mode', action='store_const', const='apply')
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
        clients = keycloak.admin('GET', f'/{part(realm)}/clients?max=1000')
        containers = [
            c for c in clients
            if c['clientId'] == 'realm-management' or (realm == 'master' and c['clientId'].endswith('-realm'))
        ]
        scopes = keycloak.admin('GET', f'/{part(realm)}/client-scopes')
        scope = next((s for s in scopes if s['name'] == SCOPE), None)
        for client in sorted((c for c in clients if c.get('serviceAccountsEnabled')), key=lambda c: c['clientId']):
            name = f'{realm}/{client["clientId"]}'
            seen.add(name)
            if not client.get('enabled', True):
                print(f'{name}: выключен, пропущен')
                continue
            if name not in options.also and not holds_admin_role(keycloak, realm, client, containers):
                print(f'{name}: роли административного API нет, пропущен')
                continue
            callers += 1
            line, failed = serve(keycloak, realm, client, scope, options.mode)
            print(f'{name}: {line}')
            refused += failed

    unknown = sorted(set(options.also) - seen)
    for name in unknown:
        print(f'{name}: такого служебного клиента нет')
    print(f'admin-scope: клиентов административного API {callers}, отказов {refused}')
    sys.exit(1 if refused or unknown else 0)


if __name__ == '__main__':
    main()
