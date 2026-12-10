# План

**Task:** RT-4117 · **Branch:** RT-4117-day1-release
**Путь:** полный · 10 строк · правятся файлы без расширения, которых лёгкий путь не знает
**Behaviour:** unchanged — правятся список исключений git и план серии
**Причина:** выпуск складывает в историю дерева бинарники, которые сам же и скачал, и с ежедневным выпуском дерево пухнет на 11 МБ в день — `.github/workflows/publish-agent-kit.yml`

## Точки

- **A:** в npm лежит 0.50.0 без правок дня 1. Каждый выпуск добавляет в историю четыре бинарника, около 11 МБ: так вышло с 0.49.0 и 0.50.0.
- **Эта задача доводит до:** выпуск готов к запуску и бинарников в историю не кладёт. Сам выпуск идёт после PR эпика в главную, по слову владельца.
- **Признак:** `git ls-files native` → пусто; `git check-ignore native/rt-kit-linux-x64/rt-kit` → печатает путь. Сегодня первая называет четыре файла, вторая молчит.
- **Веха G эпика:** отказов ≤ 5 на сессию; её признак и признак выпуска снимаются после запуска. `npm view @rt-tools/agent-kit version` выше 0.50.0, в пустой папке `init --all` и `sync` отвечают кодом 0, в трёх новых сессиях нет отказа шлюза на правило шага.
- **Метрика:** нет: ремонт выпуска; сам выпуск назовёт «правило не загружено: вниз».

## След задачи

| Что | Где |
| --- | --- |
| Исключения git (правится) | `.gitignore` |
| Бинарники прошлых выпусков, удаляются (правится) | `native/rt-kit-darwin-arm64/rt-kit`, `native/rt-kit-darwin-x64/rt-kit`, `native/rt-kit-linux-arm64/rt-kit`, `native/rt-kit-linux-x64/rt-kit` |
| План эпика (правится) | `docs/plans/step-engine.md` |
| Выпуск, читается | `.github/workflows/publish-agent-kit.yml` |

## Решение

Решения нет: правка не добавляет ни файла кода, ни набора, ни символа.

## Этапы

### 1. Выпуск готов и не растит историю

- **Steps:**
    1. Папка `native/` убрана из git и названа в `.gitignore`
       Check: `test -z "$(git ls-files native)" && git check-ignore -q native/rt-kit-linux-x64/rt-kit` → exit 0
    2. План эпика называет RT-4116 влитой, RT-4117 в работе, а признаком выпуска — версию выше 0.50.0
       Check: `grep -cE 'RT-4116 .*влито|RT-4117 .*в работе|version. выше 0\.50\.0' docs/plans/step-engine.md` → = 3
    3. Собранный пакет ставится в пустую папку, и сверка раскладки называет одни черновики
       Check: `pnpm -s run build:agent-kit >/dev/null 2>&1 && D=$(mktemp -d) && (cd dist/agent-kit && npm pack --silent --pack-destination "$D" >/dev/null) && mkdir "$D/app" && cd "$D/app" && echo '{"name":"x","version":"1.0.0","private":true}' > package.json && git init -q && npm i --silent ../*.tgz >/dev/null 2>&1 && npx --no-install agent-kit init --all >/dev/null 2>&1 && npx --no-install agent-kit sync >/dev/null 2>&1 && { npx --no-install agent-kit sync --check > c.log 2>&1; test "$(grep -c 'остался черновиком' c.log)" = "$(sed -n 's/^sync --check: расхождений //p' c.log)"; }` → exit 0
- **Readiness sign:** выпуск можно запускать, как только эпик влит в главную.
- **Verified by:** `git ls-files native` — пустой вывод

## Чего эта работа не делает

- Не выпускает пакет: выпуск идёт после слияния эпика в главную, по слову владельца.
- Не убирает 22 МБ, уже лежащие в истории: для этого пришлось бы переписать главную ветку.
