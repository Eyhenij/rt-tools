# The changelog — releases 0.41.0 … 0.43.0

The old part of the journal, carried out of `projects/agent-kit/CHANGELOG.md`: that one outgrew the document length limit,
while the generator appends a new release only at the beginning and does not reach these lines. The
fresh releases are there, here only a description of the past; it is not edited.

# [0.43.0](https://github.com/Eyhenij/rt-tools/compare/rt-agent-kit%400.42.4...rt-agent-kit%400.43.0) (2026-12-02)

**Метрика выпуска:** нет. Ремонт — проверки без node, jq, perl и за пределом пропускали действие молча, теперь запрещают и называют выход

### Bug Fixes

- **rt:agent-kit:** git-хуки запрещают пин node старее 18 по ответу владельца (RT-3796) ([c948b20](https://github.com/Eyhenij/rt-tools/commit/c948b201d5699b159784786237a5b98265a31415))
- **rt:agent-kit:** perl идёт первым ограничителем, и вызов не переживает снятие хука после первого круга ревью (RT-3779) ([16c7023](https://github.com/Eyhenij/rt-tools/commit/16c7023488b2bd1cb19408ee003e7f339e264828))
- **rt:agent-kit:** вложенный ограничитель ждёт после сигнала вдвое меньше внешнего после второго круга ревью (RT-3779) ([c812a35](https://github.com/Eyhenij/rt-tools/commit/c812a35eade3fcc30ecac73b253e896de14d8fa8))
- **rt:agent-kit:** диспетчер не запирает сессию и тексты говорят об отказе после первого круга ревью (RT-3780) ([550d120](https://github.com/Eyhenij/rt-tools/commit/550d12085ad629525995d6bfd66f78d38692f556))
- **rt:agent-kit:** зависшая проверка ночи запрещает действие, а окно разрешения запрещается там же, где вызов (RT-3832) ([4d67a1a](https://github.com/Eyhenij/rt-tools/commit/4d67a1afb1e5182e673afd291db926c11fa14390))
- **rt:agent-kit:** команда установки node проходит там, где помогает, после второго круга ревью (RT-3796) ([d1a6d01](https://github.com/Eyhenij/rt-tools/commit/d1a6d013c448ff511e717b32b34f7ded0ae94a08))
- **rt:agent-kit:** набор хода работы держит живой запуск 30 секунд и не краснеет под нагрузкой (RT-3822) ([a48f2e0](https://github.com/Eyhenij/rt-tools/commit/a48f2e0f8d3a0ca402f74132ed3931d110625f2e))
- **rt:agent-kit:** набор хода работы ждёт метку команды шага после первого круга ревью (RT-3822) ([c5230f2](https://github.com/Eyhenij/rt-tools/commit/c5230f2e14eac0d88cb28e5e0d46078b5d8dbfcb))
- **rt:agent-kit:** набор хода работы проверяет, что оборванный запуск вернул папку, после второго круга ревью (RT-3822) ([208ffbc](https://github.com/Eyhenij/rt-tools/commit/208ffbc96a52e9138423d0993de947abcb83b8fe))
- **rt:agent-kit:** негодная команда и node не по пину запрещают действие (RT-3796) ([4a4ab09](https://github.com/Eyhenij/rt-tools/commit/4a4ab0944ba9586da0b7bb1060653d93c53363ac))
- **rt:agent-kit:** негодный байт не стирает слова запрета окна, тексты называют окно после второго круга ревью (RT-3832) ([e89b3f7](https://github.com/Eyhenij/rt-tools/commit/e89b3f793c14e424b9066815257d19db0ff69c58))
- **rt:agent-kit:** отказ о негодном ограничителе называет рабочий выход и пин берётся у сессии после второго круга ревью (RT-3780) ([dbc1cba](https://github.com/Eyhenij/rt-tools/commit/dbc1cba6ba8df76c16067f578976e461113a32c5))
- **rt:agent-kit:** отказ окна разбирается при управляющем знаке, повторный конец хода отпущен после первого круга ревью (RT-3832) ([efb28eb](https://github.com/Eyhenij/rt-tools/commit/efb28ebdb093ae93ba30f1e6da358b738052c5ed))
- **rt:agent-kit:** отказ отправки о node называет выход из своей строки (RT-3796) ([c33accd](https://github.com/Eyhenij/rt-tools/commit/c33accdbbea0fe881723f97a4fb9eb14e875d0b8))
- **rt:agent-kit:** отказ при отправке не обещает пропуск по пределу, а называет запрет диспетчера (RT-3844) ([ca0c845](https://github.com/Eyhenij/rt-tools/commit/ca0c845fc416480a4b2ca459045ac5f3637d483f))
- **rt:agent-kit:** правки пределов проверок после второго круга ревью (RT-3797) ([3924df6](https://github.com/Eyhenij/rt-tools/commit/3924df66294dfc8d45bc4034e85db8ddf011a608))
- **rt:agent-kit:** правки пределов проверок после первого круга ревью (RT-3797) ([50dc6d5](https://github.com/Eyhenij/rt-tools/commit/50dc6d53f5d0e488fc5372e1efa4dc4a30ac7fc0))
- **rt:agent-kit:** предел получает каждая проверка диспетчера, зависшая запрещает действие (RT-3797) ([3ec8b04](https://github.com/Eyhenij/rt-tools/commit/3ec8b043cacb2ecaba877f0341660a7638642e1a))
- **rt:agent-kit:** проверка открытия PR объявляет предел на повтор шагов плана (RT-3797) ([03b1ba6](https://github.com/Eyhenij/rt-tools/commit/03b1ba677653024988bdfb8ce1790045df8568e6))
- **rt:agent-kit:** пять хуков ограничивают время через rt_limited и снимают по пределу вызов вместе с потомками (RT-3779) ([e3bc3ed](https://github.com/Eyhenij/rt-tools/commit/e3bc3ed833e4d8ff83ce6a877c5a4070f2bdd439))
- **rt:agent-kit:** старый пин запрещён и выход по node не зацикливается после первого круга ревью (RT-3796) ([b30e36f](https://github.com/Eyhenij/rt-tools/commit/b30e36fc1e4f632af30cef59ba9da65ec146bf10))
- **rt:agent-kit:** хуки отказывают без команды и по пределу вместо молчаливого пропуска (RT-3780) ([36fd85f](https://github.com/Eyhenij/rt-tools/commit/36fd85faf96e154002bd47fdf9f49b0164933f6c))

### После обновления

- Диспетчер запрещает вызов, окно разрешения и конец хода, когда `jq` или perl не найдены или не
  исполняют проверочный код, или когда рядом нет `time-limit.sh`, `facts.sh` или `answers.sh` этой
  версии. Это чинит владелец в своём терминале.
- Запрещены они и тогда, когда временный файл не пишется или ответ проверки оборван полным диском:
  освободить диск или поправить `TMPDIR`.
- Диспетчеру нужен Node 20 или новее, а с пином в `.nvmrc` — подходящий пину. Негодный `node` из PATH
  он заменяет узлом из nvm. Если годного нет, из отказа проходит одна строка `nvm install`. Другой
  путь — каталог годного `node` в PATH под `env`. Пин старее 18 запрещён. Без `nvm.sh`, при таком пине
  и когда ставимая версия уже стоит и не запускается, строка не проходит: это чинит владелец.
- Так же проверяются коммит и отправка в части работающих `node` и `jq`: вне CI они отказывают и при
  `node` не по `.nvmrc`. Пин старее 18 запрещают и они. Границы 20 и проверки perl у git-хуков нет.
- Поднимите `timeout` записи диспетчера в `.claude/settings.json` до числа, которое назовёт
  `agent-kit sync --check`: до этого проверка красная.
- Каждый вызов инструмента стал дольше примерно на 135 мс — по 70 мс до и после вызова, а при замене
  `node` из nvm — по оценке около 220 мс.
- У каждой проверки диспетчера есть предел: объявленный, без объявленного 300 с, на вводе владельца
  8 с, и не больше остатка `timeout` записи события. Зависшая запрещает вызов, окно разрешения и
  конец хода, на прочих событиях о ней сообщается. Предел поднимает `RT_HOOK_LIMIT_<имя файла>`, предел проверки команд —
  `RT_HOOK_LIMIT_PROBE` (до 30 с, на вводе до 8). Вызов оболочки от этих пределов медленнее не стал:
  2,3 с → 2,2 с на паре событий, разница в пределах разброса.
- Своей долгой проверке дерева нужны строка `# rt-hook-timeout:` в шапке и прибавка тех же секунд к
  `timeout` записи события: `agent-kit sync --check` этого числа не назовёт.
- Проверка открытия PR объявляет предел 3600 с: она заново выполняет проверки всех шагов плана.
  Нужный `timeout` записи вызова инструмента вырос на эти секунды.
- Проверка остановки владельцем на вводе получает 8 с: её внутренний предел 10 с там не срабатывает.
- Ночная проверка за пределом запрещает действие: вопрос, вход в режим плана, окно разрешения и
  вопрос другой проверки. Это так и днём, и без списка к утру: идёт ли ночь, тогда неизвестно. Предел
  движка — 10 с, его поднимает `RT_NIGHT_CALL_LIMIT`. В 0.42.4 такое окно открывалось.
- Окно разрешения диспетчер запрещает там же, где вызов инструмента: без команды, с негодным файлом
  рядом, по пределу проверки, без временного файла и при зависшем `jq`. Выход из слияния и строка
  `nvm install` проходят, и их окно ночью ждёт вас. С неустановленным или сломанным движком ночные
  проверки пропускают окно, как прежде.
- Окно запрещает и проверка, которая не разбирается или выходит с любым ненулевым кодом. Своя
  проверка дерева на `PermissionRequest`, выходящая с кодом 1, теперь запрещает каждое окно и днём;
  прежде окно открывалось.
- Свой хук дерева, который зовёт `rt_night_call`, получает код 124, когда движок не уложился в предел.
  Запретите действие вызовом `rt_night_refused <событие> <имя хука> "<ввод хука>"`: по вводу повторный
  конец хода отпускается.
- Две проверки вида `agent` — вопрос владельцу и конец хода — по своему пределу пока пропускают
  действие: их выполняет приложение, мимо диспетчера.
- Хук, подключённый мимо диспетчера, на негодной команде по-прежнему пропускает действие, и предела
  диспетчера у него нет. Без предела идут и вызовы `git` самим диспетчером, и git-хуки коммита и
  отправки.

## [0.42.4](https://github.com/Eyhenij/rt-tools/compare/rt-agent-kit%400.42.3...rt-agent-kit%400.42.4) (2026-12-01)

**Метрика выпуска:** минут впустую, вниз

### Bug Fixes

- **rt:agent-kit:** большое действие ночью отказано, строка об обрыве и тексты ночи исправлены после первого круга ревью (RT-3572) ([4e9b8e3](https://github.com/Eyhenij/rt-tools/commit/4e9b8e33840b711dc7d66666738bba2031124c38))
- **rt:agent-kit:** большой вызов ночью отказан и через диспетчер, а строка об обрыве не теряется после второго круга ревью (RT-3572) ([9099a04](https://github.com/Eyhenij/rt-tools/commit/9099a04de03f23243b963fe491ff06c13094006c))
- **rt:agent-kit:** запрет вопросов не читается остановкой, а ночь по часам он не кончает, после второго круга ревью (RT-3571) ([0c94790](https://github.com/Eyhenij/rt-tools/commit/0c9479057821748a1ec4567d38dfdfe444c09898))
- **rt:agent-kit:** команда ночи и тексты о ночи по словам и о конце её работы (RT-3721) ([9f4e2c6](https://github.com/Eyhenij/rt-tools/commit/9f4e2c660fbde0c8bd7629a97757eb121ccde02f))
- **rt:agent-kit:** новые проверки ночи читают сохранённую запись, а строка об обрыве разбирается без имён в образце (RT-3572) ([a414969](https://github.com/Eyhenij/rt-tools/commit/a4149699d94a8e0633234c82afa454e526a51900))
- **rt:agent-kit:** ночь переживает запрет вопросов, а отказ и судья исправлены после первого круга ревью (RT-3571) ([615e8dd](https://github.com/Eyhenij/rt-tools/commit/615e8dd117965e217047f0acf7678e5253fa1484))
- **rt:agent-kit:** ночь по словам идёт без меню, строка конца ночи отпускает ход (RT-3721) ([c9d85d5](https://github.com/Eyhenij/rt-tools/commit/c9d85d5ff351628c1840ebf799627f24e5748b50))
- **rt:agent-kit:** ночь по словам переживает жалобу на остановку, а запрет останавливаться снимает остановку (RT-3571) ([fea1c39](https://github.com/Eyhenij/rt-tools/commit/fea1c398c7584e9e52402862958fdd34a9542a7a))
- **rt:agent-kit:** ночь по словам читает приказ целиком после первого круга ревью (RT-3721) ([46186e9](https://github.com/Eyhenij/rt-tools/commit/46186e99acdb15f1460b0cd115855a8de9b28167))
- **rt:agent-kit:** ночью вопрос проверки уходит отказом (RT-3572) ([b648e64](https://github.com/Eyhenij/rt-tools/commit/b648e64f3b45b96c52da7534b6e42b5d72d7f444))
- **rt:agent-kit:** ночью вход в режим плана отказан (RT-3572) ([ec394a6](https://github.com/Eyhenij/rt-tools/commit/ec394a6b2ac59645e4cfb3276466a06aaf7c35e7))
- **rt:agent-kit:** ночью окно разрешения среды отклоняется (RT-3572) ([5da432d](https://github.com/Eyhenij/rt-tools/commit/5da432dae1c14736048c33eceb47adb360b1e5d4))
- **rt:agent-kit:** отказ конца хода ночью не зовёт владельца (RT-3572) ([fa26e2b](https://github.com/Eyhenij/rt-tools/commit/fa26e2b43c56d1853627217504a35c2abdf9aacc))
- **rt:agent-kit:** следующий ход называет обрыв по отказам подряд (RT-3572) ([ffd1f11](https://github.com/Eyhenij/rt-tools/commit/ffd1f11172db7c5276dff4cd776e2309648cf72e))
- **rt:agent-kit:** строка умолчания не называет выход, который не отпускает (RT-3572) ([7bb7503](https://github.com/Eyhenij/rt-tools/commit/7bb750342a2031ba6c91259624a46830d5fdccb6))
- **rt:agent-kit:** судья конца хода читает ночь по словам и конец работы ночи (RT-3571) ([20b7a14](https://github.com/Eyhenij/rt-tools/commit/20b7a144a02610c274630da315c2822417300c6d))
- **rt:agent-kit:** тексты ночи по словам и сверка приказа после второго круга ревью (RT-3721) ([0c2a58a](https://github.com/Eyhenij/rt-tools/commit/0c2a58ab4bf8f34ea36b527523e577109c7e3e45))

### Features

- **rt:agent-kit:** ночью вопрос владельцу отказан проверкой, а отказ называет умолчание (RT-3571) ([b816092](https://github.com/Eyhenij/rt-tools/commit/b8160920bd8075d185bd4c4d46e9454fae3370f2))

### После обновления

- Повторите `agent-kit sync` и перезапустите открытые сессии. `sync` дописывает в `.claude/settings.json` новое
  событие диспетчера `PermissionRequest`. Пока записи нет, `agent-kit sync --check` называет её расхождением и
  выходит с кодом 1. Настройку, которая не разбирается как JSON, `sync` не пишет, а печатает запись: её вручную
  сливают с разделом `hooks`.
- Ночь проверки узнают по ночному списку: это последний по имени файл `*-ночь.md` в `.claude/handoff` или в
  папке `RT_HANDOFF_DIR`. Список ночи со сроком создаёт команда `/night`, без срока его пишет сессия. Со строкой
  «Автономно до: ГГГГ-ММ-ДДTЧЧ:ММ» в начале списка ночь идёт до этого момента во всех сессиях рабочей копии.
- Список без строки «Автономно до:» тоже читается как ночь, если после «Граница:» в кавычках «…» дословно стоят
  слова из вашего сообщения. Такая ночь действует в той сессии, где вы это написали. Её кончают ваше следующее
  сообщение без этих слов и Esc. Жалоба на остановку и запрет вопросов вроде «не спрашивай» её не кончают.
- Пока идёт ночь, проверки отказывают вопросу `AskUserQuestion`, входу в режим плана и окну разрешения самой
  среды. Проверка, которая днём спрашивает окном, ночью отказывает без окна.
- Вернулись раньше срока — напишите об этом сессии: она ставит в строке «Автономно до:» текущий момент. Строку
  можно поправить и самому.
- Проверка конца хода ночью не зовёт владельца и называет ночное действие. Идущей ночью она отпускает ход, когда
  последняя строка списка начата словами «Работа ночи кончилась». Строка не помогает при ожидании проверок сборки
  на сервере, после вашей остановки при идущей фоновой работе и в случае после жалобы ниже. Другие проверки конца
  хода она не снимает.
- При новом приказе работать дальше старую строку конца убирают, иначе она отпустит первый же ход. В ночи без
  срока новый приказ ставят в кавычки «Граница:» вместо старой цитаты. Там после жалобы или запрета вопросов
  строка конца ход не отпускает. Тогда её убирают, цитату заменяют этим сообщением и снова спрашивают очередь.
  Строку пишут заново, только когда работы нет.
- Ход, который среда оборвала после отказов подряд, называет первая строка следующего хода, и днём тоже. Ночь
  всё ещё может встать: после восьми отказов конца хода подряд, на открывшемся окне, при окне контекста выше
  порога остановки, сломанном движке и молчащем хостинге.
- Окна ночью ещё открываются на выходе из режима плана, на сетевом запросе песочницы и в диалоге сервера
  инструментов.
- Открываются все окна, когда ночного списка нет или когда в записи сессии ночи без срока нет вашего слова. То
  же, когда проверка не смогла ответить: нет `jq`, `node` или `perl`, движок не установлен, сломан или отвечает
  дольше 10 секунд.
- Как и в 0.42.3, проверки молчат, когда движок или решатель вызваны по пути с символьной ссылкой: программа
  выходит без ответа, и вызов проходит днём и ночью. Путь без ссылок печатает `pwd -P`; сессию открывают по
  нему, а каталоги `.claude` и `tools` внутри дерева не должны быть ссылками.
- В режимах, где среда спрашивает перед записью, окно может открыть и правка самого ночного списка. Пока вы на
  месте, проверьте, что правка списка инструментом правки проходит без окна.
- Обычный отказ проверки перед вызовом, не заменяющий окно, ночью по-прежнему предлагает принести владельцу цену
  обхода и ждать его слова. Это старый текст: по правилу `autonomous-work` ожидание записывают строкой в ночной
  список и берут следующую работу.
- Свой хук дерева, который открывает окно сам, а не через `rt_decide`, должен читать ночь сам. Подключите в нём
  `night-call.sh` и спросите `rt_night_call "$input"`: код 0 значит, что ночью вызов отклоняют.
- На входе вызова длиннее 30000 знаков диспетчер больше не передаёт переменные `RT_HOOK_INPUT` и `RT_HOOK_CMD`.
  Свой хук дерева, читавший их напрямую, подключает `hook-input.sh`, зовёт `rt_hook_read`, снимает выгрузку
  `export -n RT_HOOK_INPUT` и берёт команду функцией `rt_hook_cmd`.

## [0.42.3](https://github.com/Eyhenij/rt-tools/compare/rt-agent-kit%400.42.2...rt-agent-kit%400.42.3) (2026-11-30)

**Метрика выпуска:** пустые отказы ask-judge, вниз

### Bug Fixes

- **rt:agent-kit:** time-limit.sh исполняемый, как все файлы хуков пакета (RT-3773) ([eaa2c4d](https://github.com/Eyhenij/rt-tools/commit/eaa2c4dc06edff64046c2a0fa8f538a0d44f3831))
- **rt:agent-kit:** time-limit.sh назван подключаемым файлом в таблице решений хуков (RT-3773) ([ad710bf](https://github.com/Eyhenij/rt-tools/commit/ad710bf65314c273a8084655e7b88987d0022190))
- **rt:agent-kit:** ветки задач эпика ищутся по ключу строки плана после второго круга ревью (RT-3772) ([377230a](https://github.com/Eyhenij/rt-tools/commit/377230abd3bca5b92b42b8f7facadb4525bd55fa))
- **rt:agent-kit:** выходы эпика берут ключ строки плана, судья называет ключ буквами после первого круга ревью (RT-3772) ([fe903bb](https://github.com/Eyhenij/rt-tools/commit/fe903bb093b3e2ec3ab70d6b3b42214f72683327))
- **rt:agent-kit:** меню застревания и выходы эпика берут ключ задачи из ветки (RT-3772) ([eceaa35](https://github.com/Eyhenij/rt-tools/commit/eceaa357fc22b5aa81c6867ce0b8ba04f98a6897))
- **rt:agent-kit:** новая набранная правка открывает новое окно о слове, отказы раскладки называют свои выходы после второго круга ревью (RT-3776) ([2163108](https://github.com/Eyhenij/rt-tools/commit/216310881e9742bcf56541a89af4bfd684841cab))
- **rt:agent-kit:** ограничитель perl снимает группу процессов вызова, набор проверяет срабатывание предела (RT-3773) ([24ed9f9](https://github.com/Eyhenij/rt-tools/commit/24ed9f93ae6ab902967eae9cc90ecdddee33cfe2))
- **rt:agent-kit:** ограничитель добивает группу при HUP, INT, QUIT и TERM после первого круга ревью (RT-3773) ([d0589a8](https://github.com/Eyhenij/rt-tools/commit/d0589a8bdcf37587c28c78bfdeb7246cb4a40c27))
- **rt:agent-kit:** ограничитель стража хода работы после первого круга ревью (RT-3621) ([7c22c1e](https://github.com/Eyhenij/rt-tools/commit/7c22c1e572251fbefad71d659c48555e3355011d))
- **rt:agent-kit:** ответ окном и «нет» владельца держат повторный вопрос, запись без модели отказывает после первого круга ревью (RT-3776) ([87b9711](https://github.com/Eyhenij/rt-tools/commit/87b97115bad770aedac608fcbf32353874be52da))
- **rt:agent-kit:** пустые кавычки и длина причины читаются одинаково после второго круга ревью (RT-3771) ([3fe7233](https://github.com/Eyhenij/rt-tools/commit/3fe723389791e35eea921e298e6536942510ffc3))
- **rt:agent-kit:** случаи ограничителя стража хода работы после второго круга ревью (RT-3621) ([a94b976](https://github.com/Eyhenij/rt-tools/commit/a94b976f148df5f265eea4142af1fd418854a19a))
- **rt:agent-kit:** страж хода работы зовёт движок под первым ограничителем времени, который есть на машине (RT-3621) ([94014f4](https://github.com/Eyhenij/rt-tools/commit/94014f4ea8335bd656f019cb7196028042c01d8a))
- **rt:agent-kit:** судья вопросов идёт на своей модели и пропускает окно о слове для хука (RT-3776) ([a25652f](https://github.com/Eyhenij/rt-tools/commit/a25652fbb756adb99c8ebe4756592a136f96d3c0))
- **rt:agent-kit:** хук и выход 3 выбирают строку договорённости одинаково после первого круга ревью (RT-3771) ([38fcd7f](https://github.com/Eyhenij/rt-tools/commit/38fcd7f01228ff9c48269d5f2a9ff6dae3b9071b))

### Features

- **rt:agent-kit:** одобрение плана не запирает задачу, судья мерит порядок строк (RT-3771) ([00edb69](https://github.com/Eyhenij/rt-tools/commit/00edb69a70b6f3e029b5aaee2cb9a736b5c545ab))

### После обновления

- `agent-kit sync --check` теперь отказывает записи судьи в `.claude/settings.json`, у которой нет модели: он
  краснеет на старой записи `AskUserQuestion` и на записи `Stop` без `model`. Предел судьи вопросов вырос с 60
  до 90 с. Удалите эти записи и повторите `agent-kit sync`. Дереву со своей моделью в поле `model` достаточно
  поднять `timeout` до 90; без модели один поднятый `timeout` отказ не снимает. Обычный `agent-kit sync` только
  печатает эти строки и выходит с кодом 0.

## [0.42.2](https://github.com/Eyhenij/rt-tools/compare/rt-agent-kit%400.42.1...rt-agent-kit%400.42.2) (2026-11-29)

**Метрика выпуска:** нет. Выпуск чинит хуки конца хода и текст судьи вопросов, git-guard-push не менялся

### Bug Fixes

- **rt:agent-kit:** окно после сжатия, старая метка остановки, весь ход хука совести и ответ прошлой задачи (RT-3762) ([532b7a1](https://github.com/Eyhenij/rt-tools/commit/532b7a191a49a4e83d0228493f7c775622b751cd))
- **rt:agent-kit:** правки хуков хода после второго круга ревью (RT-3762) ([2b2b67a](https://github.com/Eyhenij/rt-tools/commit/2b2b67afffc5c18a34ca1c697dfb73dcf787686d))
- **rt:agent-kit:** правки хуков хода после первого круга ревью (RT-3762) ([03e2a1a](https://github.com/Eyhenij/rt-tools/commit/03e2a1ae98741796c188e7c02c713295ca4eecfc))

## [0.42.1](https://github.com/Eyhenij/rt-tools/compare/rt-agent-kit%400.42.0...rt-agent-kit%400.42.1) (2026-11-27)

**Метрика выпуска:** отказов проверок turn-exit-guard, вниз

### Bug Fixes

- **rt:agent-kit:** жалоба на то, что агент не остановился, остановку не снимает (RT-3672) ([54fab45](https://github.com/Eyhenij/rt-tools/commit/54fab45af0b10a0991da99a53c79460eac978e0c))
- **rt:agent-kit:** запрет вызовов после остановки после второго круга ревью (RT-3673) ([3fa4b01](https://github.com/Eyhenij/rt-tools/commit/3fa4b012c76ae2d377c8e0845a404fb6d3078e29))
- **rt:agent-kit:** запрет вызовов после остановки после первого круга ревью (RT-3673) ([98b6434](https://github.com/Eyhenij/rt-tools/commit/98b64344897b0b3a5c0d396c942ea5827eaee4ed))
- **rt:agent-kit:** остановка владельца после второго круга ревью (RT-3672) ([637e489](https://github.com/Eyhenij/rt-tools/commit/637e4893a3f4ad512271071170ae1c91096bc67e))
- **rt:agent-kit:** остановка владельца после первого круга ревью (RT-3672) ([eade395](https://github.com/Eyhenij/rt-tools/commit/eade395d3a99182f9f1f4a531292fab92745907b))
- **rt:agent-kit:** отказ Monitor по своему фоновому после второго круга ревью (RT-3674) ([c52db07](https://github.com/Eyhenij/rt-tools/commit/c52db07e08afc5170af1caf325a65a101a1f740f))
- **rt:agent-kit:** отказ Monitor по своему фоновому после первого круга ревью (RT-3674) ([6b987bf](https://github.com/Eyhenij/rt-tools/commit/6b987bf94b864f2ab4e68e30edade761fccb8457))
- **rt:agent-kit:** отсев хука Monitor без слов tee и perl (RT-3674) ([8c40232](https://github.com/Eyhenij/rt-tools/commit/8c40232121541a129bf065a1c98737bd8fb2e985))
- **rt:agent-kit:** прогон и текст судьи вопросов после первого круга ревью (RT-3584) ([bedb373](https://github.com/Eyhenij/rt-tools/commit/bedb373d3b80dbc193765cd396da5d2ace625f29))
- **rt:agent-kit:** слово из очереди считается со времени постановки (RT-3673) ([41057cb](https://github.com/Eyhenij/rt-tools/commit/41057cb4acb01a5794c9eb9d26c176460179a3cd))
- **rt:agent-kit:** судья вопросов пускает влитие ветки задачи (RT-3584) ([e3b9f34](https://github.com/Eyhenij/rt-tools/commit/e3b9f348407a1a8dbcacff385fe90285c7347583))
- **rt:agent-kit:** флаг без значения и тексты судьи вопросов после второго круга ревью (RT-3584) ([c374ab8](https://github.com/Eyhenij/rt-tools/commit/c374ab8c5884b9b9ea7cce1ffc23db22e47e0e49))

### Features

- **rt:agent-kit:** вторые судьи читают ту же остановку владельца (RT-3672) ([cbe3b9c](https://github.com/Eyhenij/rt-tools/commit/cbe3b9c13d82b56f43b318199247d833dbdfd0ec))
- **rt:agent-kit:** движок судит Monitor, который печатает строку на каждый шаг своего фонового (RT-3674) ([3393209](https://github.com/Eyhenij/rt-tools/commit/3393209a829b2ab6c5b797a9c58c016441578634))
- **rt:agent-kit:** мера остановки судит вызов и своё фоновое (RT-3673) ([7463236](https://github.com/Eyhenij/rt-tools/commit/7463236cacbcdce7b2c0cf3605d713c50112abcd))
- **rt:agent-kit:** остановка владельца — состояние по словам записи (RT-3672) ([1af4d95](https://github.com/Eyhenij/rt-tools/commit/1af4d956e875a8b72cf44ec85131bd79aee66def))
- **rt:agent-kit:** после остановки ход от уведомления не делает работу (RT-3673) ([e50ca5c](https://github.com/Eyhenij/rt-tools/commit/e50ca5c3d73b23943a19d5d3d731ff102ffab5ff))
- **rt:agent-kit:** хук отказывает Monitor, который печатает строку на каждый шаг своего фонового (RT-3674) ([421bee7](https://github.com/Eyhenij/rt-tools/commit/421bee742915c58fcb4e0423341f761250188e66))

* **rt:agent-kit:** запись одного дня 24.11 проверяется по точкам: ночь без меню при границе впереди (ночь самой записи — задача RT-3721), одобрение плана после ролей, остановка словом владельца, Esc и слова владельца после него, `Monitor` по своему фоновому. Выпуск кита гоняет этот набор и записанные ходы на собранном издании до коммита версии (RT-3594)
* **rt:agent-kit:** судья вопросов пускает вопрос о влитии ветки задачи, названной ключом, и держит влитие, которое снимает проверку, пропускает роли, обходится без действия владельца, дописывает своё снятие или отдаёт работу при готовом ходе. Повтор записанных ходов судьёй берёт пары одного хука (`--key ask`), модель (`--model`), ждёт вызов 90 с и один раз повторяет вызов за пределом, пустой ответ или ответ без вердикта; запуск без пар и флаг без значения дают код 1 (RT-3584)

# [0.42.0](https://github.com/Eyhenij/rt-tools/compare/rt-agent-kit%400.41.1...rt-agent-kit%400.42.0) (2026-11-27)

**Метрика выпуска:** нет. Метрика эпика RT-3693 — обращения к владельцу на задачу, её считает команда owner:touches, в списке метрик выпуска её нет

### Bug Fixes

- **rt:agent-kit:** исполнитель сливает одной формой команды, иное слияние вне кавычек отбито после второго круга ревью (RT-3701) ([df17cd3](https://github.com/Eyhenij/rt-tools/commit/df17cd35c7dbe1611b576a0a9760a5865d03dfc4))
- **rt:agent-kit:** кавычки вокруг merge не прячут слияние, heredoc не судится, gh alias в границах (RT-3701) ([ebdf665](https://github.com/Eyhenij/rt-tools/commit/ebdf665e2a50bb4761256ce523eb0c72f67afb6b))
- **rt:agent-kit:** копии продолженной сессии и одной миллисекунды считаются один раз после первого круга ревью (RT-3696) ([a9807c8](https://github.com/Eyhenij/rt-tools/commit/a9807c8d912b9749e90d6c7525fde54f0ffbb1eb))
- **rt:agent-kit:** слова одной миллисекунды и копии на другой ветке считаются верно после второго круга ревью (RT-3696) ([eec7b68](https://github.com/Eyhenij/rt-tools/commit/eec7b689d42ccaf4420b29aa40099ca872b6851b))
- **rt:agent-kit:** сообщение посреди хода, повторённое записью, считается один раз (RT-3696) ([3ad9519](https://github.com/Eyhenij/rt-tools/commit/3ad95193d5f6ddafdd539a26faddfb1e48b490e4))
- **rt:agent-kit:** хук судит каждое слияние команды — полный путь, обёртка, номер после ключей, токен после первого круга ревью (RT-3701) ([6082a64](https://github.com/Eyhenij/rt-tools/commit/6082a64fcfb36d54ae086ca158d2454df1a7741b))

### Features

- **rt:agent-kit:** вид набранного сообщения, второй запуск хука не пишет строки повторно (RT-3696) ([e088d47](https://github.com/Eyhenij/rt-tools/commit/e088d4748198a6466a7c3e5c351d2d3f9d715d6f))
- **rt:agent-kit:** хук слияния знает базу PR и адрес автора, слияние в main — кнопка владельца (RT-3701) ([6864829](https://github.com/Eyhenij/rt-tools/commit/68648298edf72ef4c6f65b0830e93b3d457c74f1))

## [0.41.1](https://github.com/Eyhenij/rt-tools/compare/rt-agent-kit%400.41.0...rt-agent-kit%400.41.1) (2026-11-26)

**Метрика выпуска:** нет. Исправление проверки хода работы при слиянии проверенной базы (RT-3691)

### Bug Fixes

- **rt:agent-kit:** выбор стороны при слиянии после второго круга ревью (RT-3691) ([c61bdab](https://github.com/Eyhenij/rt-tools/commit/c61bdab080a0a7b665e11516103e542407374a6d))
- **rt:agent-kit:** выбор стороны при слиянии после первого круга ревью (RT-3691) ([aa670ee](https://github.com/Eyhenij/rt-tools/commit/aa670ee5482032544065df1f454b4398c99e550a))

### Features

- **rt:agent-kit:** при слиянии проверенной базы проверка хода работы пропускает выбор стороны в блоке конфликта ([8b3ed7c](https://github.com/Eyhenij/rt-tools/commit/8b3ed7cd3e2873a56ff9f24fc06bb1bb68247211))

# [0.41.0](https://github.com/Eyhenij/rt-tools/compare/rt-agent-kit%400.40.0...rt-agent-kit%400.41.0) (2026-11-26)

**Метрика выпуска:** минут впустую, вниз

### Bug Fixes

- **rt:agent-kit:** вопрос о PR до набора после второго круга ревью (RT-3628) ([5e12910](https://github.com/Eyhenij/rt-tools/commit/5e12910aa24794a031582bf40e999d1823691f77))
- **rt:agent-kit:** готовность PR до набора после первого круга ревью (RT-3628) ([5e3232c](https://github.com/Eyhenij/rt-tools/commit/5e3232cabe9595e4fe67d0987ab49d48b1079640))
- **rt:agent-kit:** единственная задача разбора после второго круга ревью (RT-3627) ([0276f6f](https://github.com/Eyhenij/rt-tools/commit/0276f6f2c202f87fe0a8b2872ac2df5e72236e08))
- **rt:agent-kit:** единственная задача разбора после первого круга ревью (RT-3627) ([d3ebc2b](https://github.com/Eyhenij/rt-tools/commit/d3ebc2bd841a6609e818baa2c4e4e0260bd7e7a9))
- **rt:agent-kit:** карточка, которой хостинг не знает, основу не судит (RT-3628) ([e21cef2](https://github.com/Eyhenij/rt-tools/commit/e21cef278362a366804cb78bfaa8ec14d03fae37))
- **rt:agent-kit:** ловушка пробы стража после первого круга ревью (RT-3683) ([f31393e](https://github.com/Eyhenij/rt-tools/commit/f31393e3759603ef25c97257cd04196a92a12df4))
- **rt:agent-kit:** набор рядом со вторым кругом после второго круга ревью (RT-3630) ([db9d4ab](https://github.com/Eyhenij/rt-tools/commit/db9d4ab83603d1266cc8fb8cb1ebae9b0db88299))
- **rt:agent-kit:** набор рядом со вторым кругом после первого круга ревью (RT-3630) ([0c48388](https://github.com/Eyhenij/rt-tools/commit/0c483881365bed97619a048937b338a7b4765cf8))
- **rt:agent-kit:** пробы стража dev-server-guard не зависят от скорости машины (RT-3683) ([07c74cf](https://github.com/Eyhenij/rt-tools/commit/07c74cf6f211771c1449282913c1a0e9ddbb0186))
- **rt:agent-kit:** путь ревью правки после второго круга ревью (RT-3626) ([941fc59](https://github.com/Eyhenij/rt-tools/commit/941fc59e676719c2b48093e0e241390b991fa578))
- **rt:agent-kit:** путь ревью правки после первого круга ревью (RT-3626) ([e218849](https://github.com/Eyhenij/rt-tools/commit/e21884966e71e0985abbb448bc1b166ba2cdf706))
- **rt:agent-kit:** слияние main в эпик укладывается в пределы длины (RT-3676) ([4823b70](https://github.com/Eyhenij/rt-tools/commit/4823b70aced0ac8d367ed111538f5e052eaff74f))
- **rt:agent-kit:** этап и архивная запись после второго круга ревью (RT-3631) ([3f2b086](https://github.com/Eyhenij/rt-tools/commit/3f2b08663261fbaf4aa5c3398ea5388f23f1b1e2))
- **rt:agent-kit:** этап и архивная запись после первого круга ревью (RT-3631) ([72d6a60](https://github.com/Eyhenij/rt-tools/commit/72d6a60d845adbff291bfc411e828e7fd8659c97))

### Features

- **rt:agent-kit:** ветка с одним кругом ревью получает строку времени по шагам (RT-3626) ([762376f](https://github.com/Eyhenij/rt-tools/commit/762376f99e6134ce09148735b1aa8ca678765ffe))
- **rt:agent-kit:** движок ведёт работу вне эпика дальше второго шага (RT-3627) ([4aaa89b](https://github.com/Eyhenij/rt-tools/commit/4aaa89b8acb96d1e03b22911abac00dee65df9ac))
- **rt:agent-kit:** единственная задача разбора заводится без эпика (RT-3627) ([d0ef55f](https://github.com/Eyhenij/rt-tools/commit/d0ef55f0c5c93e3f3084aee9ce95e8a602cc0999))
- **rt:agent-kit:** защиты знают единственную задачу разбора (RT-3627) ([b12263d](https://github.com/Eyhenij/rt-tools/commit/b12263d450456a516de5b2f442fc66abb37b40a6))
- **rt:agent-kit:** лёгкому плану одобрение даётся без вызова ролей (RT-3626) ([485183d](https://github.com/Eyhenij/rt-tools/commit/485183df8b02b479e654a7666b4b4ffdf8824139))
- **rt:agent-kit:** набор не начинается, пока PR не откроется (RT-3628) ([493ceb1](https://github.com/Eyhenij/rt-tools/commit/493ceb16dc4031303eee609759778cca256cc50a))
- **rt:agent-kit:** набор рядом со вторым кругом, честный итог и снятие запуска (RT-3630) ([8e12fcf](https://github.com/Eyhenij/rt-tools/commit/8e12fcf397b51091af2df3771af8bf35f4e753c2))
- **rt:agent-kit:** этап плана меряется и отмечается одним вызовом (RT-3631) ([50f656a](https://github.com/Eyhenij/rt-tools/commit/50f656a79259a86d1ad391aca2c2f31800c379b3))
