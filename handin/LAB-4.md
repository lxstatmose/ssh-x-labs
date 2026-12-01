# Лабораторная № 4 — тесты и GitHub Actions

## Подготовленные проверки

Операция из лабораторной № 3 проверяется на уровне экспортируемой функции sshManager.sftpList, связанной с FR-5 и US-5. В контракте renderer-операция возвращает success/list/error. Менеджер возвращает массив или отклоняет Promise, а main.js преобразует результат в объект IPC. Эти два теста проверяют слой менеджера.

Тесты загружают реальный исходник менеджера в отдельный VM-контекст на каждый тест. Заглушены Electron и SSH-транспорт. Успешный сценарий проверяет пустой список и точный переданный путь. Ошибочный сценарий проверяет сообщение No active SSH connection for this tab и отсутствие запроса каталога. Подключение к серверу и файлы пользовательских профилей для тестов не требуются.

Локально выполнено npm test, результат — 2 теста пройдены, 0 ошибок. Фактические прогоны GitHub Actions необходимо выполнить в PR.

## Команды локальной проверки

Из корня проекта с установленной версией Node.js из .nvmrc

```bash
npm ci
npm test
npm run verify
```

Workflow .github/workflows/ci.yml использует Node.js из .nvmrc вместо прежней матрицы 20/22. Это согласует CI с зафиксированной локальной средой. Кроме тестов выполняются typecheck, lint и build. Зависимости и lock-файл для добавления команды test не требуют изменения.

## Порядок действий в Git

Создайте lab-4 от актуального main после слияния предыдущей лабораторной. Если подготовленные файлы уже находятся в рабочем каталоге, сначала проверьте git status, чтобы сохранить их при переключении.

Перед первым коммитом откройте tests/sftp-list.test.cjs. В первом тесте временно замените

```javascript
assert.equal(result.length, 0);
```

на

```javascript
assert.equal(result.length, 1);
```

npm test должен упасть на первом тесте. Затем выполните самостоятельно

```bash
git add tests/sftp-list.test.cjs .github/workflows/ci.yml package.json README.md handin/LAB-4.md handin/LAB-4-PULL-REQUEST.md
git commit -m "test(lab-4): demonstrate failing SFTP expectation"
git push -u origin lab-4
```

Откройте PR lab-4 → main, описание возьмите из handin/LAB-4-PULL-REQUEST.md. Во вкладке Checks дождитесь завершения CI и откройте журнал шага Test SFTP directory listing. Убедитесь, что причина — ожидаемая длина 1 вместо фактического 0. Скопируйте ссылку на запуск из Actions в описание PR.

Восстановите assert.equal(result.length, 0), выполните npm test и создайте отдельный коммит

```bash
git add tests/sftp-list.test.cjs
git commit -m "test(lab-4): restore correct empty directory expectation"
git push
```

Дождитесь успешного CI целиком, скопируйте ссылку на второй запуск в описание PR. Если упала установка, линтер или сборка, исправьте причину до слияния. После ревью и merge выполните

```bash
git switch main
git pull --ff-only
git tag lab-4
git push origin refs/tags/lab-4
```

Ссылки на оба реальных прогона и ревью являются оставшимися результатами лабораторной. Их заполняет автор PR после выполнения.
