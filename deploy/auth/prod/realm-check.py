#!/usr/bin/env python3
"""Отвечает ли каждая область узла: описание по адресу открытия и страница входа.

    python3 /opt/auth/realm-check.py

Области берутся из файлов каталога `realm` и всегда включают `master`. Зелёный итог — когда
каждая отвечает 200 на оба адреса, а выдавший в описании назван именем входа: иначе токены не
сойдутся с настройками приложений.

Имён областей вывод не несёт: выкатка зовёт эту команду, а её журнал открыт. Область названа
номером по порядку имён.
"""
import argparse
import glob
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

PUBLIC_URL = 'https://auth.message-bus.dev'
# Вызов PKCE постоянный: страница входа только открывается, кода по ней никто не получает.
CHALLENGE = 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM'


def realms(directory):
    names = {'master'}
    for number, path in enumerate(sorted(glob.glob(os.path.join(directory, '*.json'))), 1):
        try:
            with open(path, encoding='utf-8') as source:
                names.add(str(json.load(source)['realm']))
        # След отказа назвал бы файл, а имя файла чужой области несёт имя продукта.
        except (OSError, ValueError, KeyError, TypeError):
            sys.exit(f'realm-check: файл области номер {number} не читается')
    return sorted(names)


def fetch(url):
    try:
        with urllib.request.urlopen(url, timeout=15) as response:
            return response.status, response.read()
    except urllib.error.HTTPError as error:
        return error.code, b''
    except (urllib.error.URLError, OSError):
        return 'нет связи', b''


def issuer(body):
    try:
        return json.loads(body).get('issuer')
    except (ValueError, AttributeError):
        return None


def faults(url, realm):
    """Что с областью не так; пустой список — всё отвечает."""
    base = f'{url}/realms/{urllib.parse.quote(realm)}'
    found = []
    status, body = fetch(f'{base}/.well-known/openid-configuration')
    if status != 200:
        found.append(f'описание {status}')
    elif issuer(body) != base:
        found.append('выдавший в описании другой')
    login = urllib.parse.urlencode({
        'client_id': 'account-console',
        'redirect_uri': f'{base}/account/',
        'response_type': 'code',
        'scope': 'openid',
        'code_challenge': CHALLENGE,
        'code_challenge_method': 'S256',
    })
    status, _ = fetch(f'{base}/protocol/openid-connect/auth?{login}')
    if status != 200:
        found.append(f'страница входа {status}')
    return found


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--url', default=PUBLIC_URL)
    parser.add_argument('--realm-dir', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'realm'))
    parser.add_argument('--attempts', type=int, default=12)
    parser.add_argument('--pause', type=float, default=10)
    options = parser.parse_args()
    url = options.url.rstrip('/')
    names = realms(options.realm_dir)
    # Одна `master` значит, что файлы областей не прочитаны: зелёный итог по ней ничего не говорит.
    if len(names) < 2:
        sys.exit(f'realm-check: в {options.realm_dir} нет ни одного файла области')

    for attempt in range(1, options.attempts + 1):
        bad = {number: found for number, name in enumerate(names, 1) if (found := faults(url, name))}
        if not bad:
            print(f'realm-check: областей {len(names)}, каждая отвечает 200 на описание и страницу входа')
            return
        for number, found in bad.items():
            print(f'попытка {attempt}: область {number} из {len(names)}: {", ".join(found)}')
        if attempt < options.attempts:
            time.sleep(options.pause)
    sys.exit(f'realm-check: не отвечают {len(bad)} из {len(names)}')


if __name__ == '__main__':
    main()
