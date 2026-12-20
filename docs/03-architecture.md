# Архитектура SSH-X — CR-1

```mermaid
flowchart LR
  U[Пользователь] --> UI[App.tsx / SessionTab.tsx]
  UI --> P[preload.js: connectSSH]
  P --> M[main.js: ssh-connect]
  M --> S[sshManager.js: connectSSH]
  S --> V[CR-1: connConfig.hostVerifier]
  V --> K[verifyHostKey / trustHostKey]
  K <--> F[Файл userData/known_hosts]
  V --> C[ssh2.Client: разрешить или отклонить]
  C --> R[SSH-сервер]
  S --> E[onError → IPC ssh-error]
  E --> UI
```

Изменён src/main/sshManager.js. В connectSSH задаётся hostVerifier, полученный Buffer преобразуется utils.parseKey в ключ для существующих verifyHostKey/trustHostKey. При совпадении или первом доверии возвращается true, при изменении — false и предупреждение через onError. Библиотека ssh2 отвечает за завершение handshake при отказе.

Профили подключения и интерфейс sftpList сохраняют свой формат. Схема описывает путь FR-7 / US-7. Компонентный тест использует настоящий исходник менеджера и заглушки транспорта и файловой системы. Проверка полного пути через UI предусмотрена в 04-testing.md.
