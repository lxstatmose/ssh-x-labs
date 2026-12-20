# Выпуск и развёртывание SSH-X — ЛР6

Автор — Любченко Никита Тариэлович, БПИ2303.

## Подготовка среды и запуск

Нужен работающий Docker с плагином Compose. Из чистой копии выполните в корне проекта:

```bash
docker compose config --quiet
docker compose run --build --rm -T tests
docker compose up --build app
```

Сервис tests завершится после npm test, передав его код завершения. Сервис app запускает собранный Electron через npm start, виртуальный дисплей Xvfb, оконный менеджер Openbox и noVNC. Откройте в браузере http://127.0.0.1:6080/vnc.html, нажмите Connect. Ожидается окно SSH-X. При первом запуске Electron может скачивать бинарник; дождитесь появления окна, проверяя docker compose logs -f app. Порт опубликован только на loopback компьютера. VNC доступен без пароля и предназначен для локальной учебной демонстрации. Параметр --no-sandbox относится к этому изолированному контейнерному запуску. Для эксплуатации с недоверенными пользователями или серверами он непригоден без дополнительных мер защиты.

В контейнере локальный терминал выполняет команды Linux. Нативная сборка для macOS по-прежнему описана в README. Данные профилей хранятся в домашнем каталоге пользователя контейнера; они сохраняются при перезапуске того же контейнера и сбрасываются при удалении контейнера.

## Демонстрационные данные

Compose запускает SSH/SFTP-сервис demo-ssh с тестовой учётной записью:

| Поле | Значение |
| --- | --- |
| Host | demo-ssh |
| Port | 22 |
| Username | labuser |
| Password | lab-demo-only |
| Каталог | /home/labuser/demo |
| Файл | example.txt (содержимое SSH-X demo и перевод строки) |

SSH-сервис не публикует порт на хосте. Учётные данные предназначены для данного локального Docker-стенда. Для проверки входа по ключу установите публичный ключ, сгенерированный при запуске app:

```bash
docker compose exec -T app cat /home/node/.ssh/lab_ed25519.pub | docker compose exec -T demo-ssh sh -c 'cat > /home/labuser/.ssh/authorized_keys && chown labuser:labuser /home/labuser/.ssh/authorized_keys && chmod 600 /home/labuser/.ssh/authorized_keys'
```

В SSH-X выберите Key и путь `/home/node/.ssh/lab_ed25519` (путь внутри контейнера). Для теста передачи файла в локальном терминале приложения выполните `printf 'SSH-X demo\n' > /tmp/sshx-upload.txt`. Загрузите файл в /home/labuser/demo и скачайте в /tmp/sshx-download.txt. Сравните `sha256sum /tmp/sshx-upload.txt /tmp/sshx-download.txt`.

### Проверка изменения ключа хоста

Сначала выполните успешное SSH-подключение к demo-ssh, отключитесь, затем в терминале хоста выполните:

```bash
docker compose exec demo-ssh sh -c 'cp /etc/ssh/ssh_host_ed25519_key /tmp/key-before && cp /etc/ssh/ssh_host_ed25519_key.pub /tmp/key-before.pub && rm /etc/ssh/ssh_host_ed25519_key /etc/ssh/ssh_host_ed25519_key.pub && ssh-keygen -q -t ed25519 -N "" -f /etc/ssh/ssh_host_ed25519_key && kill -HUP 1'
```

Повторите подключение в SSH-X. Ожидается предупреждение о смене ключа и отказ. Восстановите прежний ключ тестового сервера:

```bash
docker compose exec demo-ssh sh -c 'cp /tmp/key-before /etc/ssh/ssh_host_ed25519_key && cp /tmp/key-before.pub /etc/ssh/ssh_host_ed25519_key.pub && kill -HUP 1'
```

Повторное подключение должно пройти. Протокол проверки находится в [04-testing.md](04-testing.md).

## Остановка и повторный запуск

```bash
docker compose stop app demo-ssh
docker compose start app demo-ssh
```

Для завершения демонстрации и удаления контейнеров выполните `docker compose down`. Тесты запускаются отдельно и не требуют сервера demo-ssh.

## Проверка выпуска

После merge lab-6 клонируйте репозиторий в отдельный каталог. Переключитесь на конкретный итоговый SHA (`git switch --detach <SHA>`), выполните две команды Compose из начала документа и заполните таблицу обязательных требований. При необходимости исправления оформите отдельным PR и повторите проверку нового итогового коммита. После успешной проверки автор ставит тег lab-6 и добавляет SHA, ссылку CI и фактическое количество тестов в комментарий к слитому PR.
