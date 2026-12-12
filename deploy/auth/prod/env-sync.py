#!/usr/bin/env python3
"""Значения узла из Secret Manager — в `.env.prod` до подъёма состава: `python3 env-sync.py .env.prod`.
Секрет `auth-node-<ПЕРЕМЕННАЯ>` даёт строку `<ПЕРЕМЕННАЯ>='<значение>'`; строки без секрета остаются. Токен и
проект дают метаданные машины, секреты читаются по REST: `gcloud` на узле может не быть. Закрытый список
секретов — предупреждение и прежний файл; значение, которое env-файл не держит, — отказ до перезапуска
Keycloak. Значения не печатаются: журнал выкатки открыт.
"""
import base64
import binascii
import json
import os
import re
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request

PREFIX = 'auth-node-'
NAME = re.compile(r'^[A-Z][A-Z0-9_]*$')
METADATA = os.environ.get('AUTH_METADATA_URL', 'http://metadata.google.internal/computeMetadata/v1')
SECRETS = os.environ.get('AUTH_SECRETS_URL', 'https://secretmanager.googleapis.com/v1')


class Closed(Exception):
    """Secret Manager не пускает машину: нет области доступа, права или включённого API."""


class Refused(Exception):
    """Секрет, который нельзя вписать в env-файл."""


def merge(text, values):
    """Текст env-файла с вписанными значениями. Ничего не читает и не пишет."""
    lines = text.splitlines()
    left = dict(values)
    out = []
    for line in lines:
        key = line.split('=', 1)[0].strip() if '=' in line and not line.lstrip().startswith('#') else None
        if key in values:
            if key in left:
                out.append(f"{key}='{left.pop(key)}'")
            continue
        out.append(line)
    out.extend(f"{key}='{left[key]}'" for key in sorted(left))
    return '\n'.join(out) + '\n'


def checked(secret, raw):
    """Значение секрета, готовое к строке в одинарных кавычках, или отказ с именем секрета."""
    try:
        value = raw.decode('utf-8')
    except UnicodeDecodeError:
        raise Refused(f'{secret}: значение не в UTF-8')
    if value.endswith('\r\n'):
        value = value[:-2]
    elif value.endswith('\n'):
        value = value[:-1]
    if '\n' in value or '\r' in value:
        raise Refused(f'{secret}: в значении перевод строки, env-файл его не держит')
    if "'" in value:
        raise Refused(f'{secret}: в значении одинарная кавычка, env-файл её не держит')
    if value[:1] == '"' or value[-1:] == '"':
        raise Refused(f'{secret}: двойная кавычка на краю значения, admin-scope.py её снимет')
    return value


def get(url, token=None):
    request = urllib.request.Request(url, headers={'Metadata-Flavor': 'Google'})
    if token:
        request.add_header('Authorization', f'Bearer {token}')
    with urllib.request.urlopen(request, timeout=20) as answer:
        return answer.read()


def fetch():
    """Значения секретов `auth-node-*`: имя переменной → значение."""
    project = get(f'{METADATA}/project/project-id').decode().strip()
    token = json.loads(get(f'{METADATA}/instance/service-accounts/default/token'))['access_token']
    names, page = [], ''
    try:
        while True:
            query = urllib.parse.urlencode({'filter': f'name:{PREFIX}', 'pageSize': 100, 'pageToken': page})
            listed = json.loads(get(f'{SECRETS}/projects/{project}/secrets?{query}', token))
            names += [s['name'] for s in listed.get('secrets', []) if s['name'].rsplit('/', 1)[1].startswith(PREFIX)]
            page = listed.get('nextPageToken', '')
            if not page:
                break
    except urllib.error.HTTPError as error:
        if error.code in (401, 403):
            raise Closed(f'список секретов отвечает {error.code}')
        raise
    values = {}
    for full in names:
        secret = full.rsplit('/', 1)[1]
        key = secret[len(PREFIX):]
        if not NAME.match(key):
            raise Refused(f'{secret}: после «{PREFIX}» должно стоять имя переменной вида A_B1')
        try:
            answer = json.loads(get(f'{SECRETS}/{full}/versions/latest:access', token))
            raw = base64.b64decode(answer['payload']['data'], validate=True)
        except urllib.error.HTTPError as error:
            raise Refused(f'{secret}: последняя версия не читается, ответ {error.code}')
        except (KeyError, TypeError, ValueError, binascii.Error):
            raise Refused(f'{secret}: в ответе нет значения в base64')
        values[key] = checked(secret, raw)
    return values


def main(path):
    try:
        values = fetch()
    except Closed as reason:
        print(f'::warning::Secret Manager закрыт для машины ({reason}): {path} остаётся прежним')
        return 0
    except Refused as reason:
        print(f'::error::секрет не вписан, выкатка встаёт: {reason}')
        return 1
    except (urllib.error.URLError, OSError) as reason:
        print(f'::error::Secret Manager или метаданные машины не ответили, выкатка встаёт: {reason}')
        return 1
    with open(path, encoding='utf-8') as source:
        text = source.read()
    merged = merge(text, values)
    if merged == text:
        print(f'из Secret Manager без изменений: секретов {len(values)}')
        return 0
    changed = sorted(key for key in values if f"{key}='{values[key]}'" not in text.splitlines())
    folder = os.path.dirname(os.path.abspath(path))
    handle, temporary = tempfile.mkstemp(dir=folder, prefix='.env-sync-')
    with os.fdopen(handle, 'w', encoding='utf-8') as target:
        target.write(merged)
    os.chmod(temporary, 0o600)
    os.replace(temporary, path)
    print('из Secret Manager вписаны: ' + (', '.join(changed) or 'повторы строк убраны'))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1]))
