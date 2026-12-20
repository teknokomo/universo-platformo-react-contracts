# @teknokomo/platformo-react-contracts

Потребительские контракты Universo MMOOMM PlayCanvas и Platformo. Версия `0.1.0` содержит нейтральную extraction-поверхность и дополнительные контракты source-lock, композиции публикаций, suite-архива, renderer metadata и UI-extension; поставляются prebuilt CommonJS, ESM и TypeScript declarations.

## Область

- PlayCanvas project, scene, asset, script, binding, generated-artifact, sourcefile, snapshot и runtime-manifest контракты.
- Узкие `PlayCanvasHostBridge` DTO для опубликованных scripts: непрозрачная передача именованных сообщений и универсальный выбор с учётом плоскости.
- `DbExecutor` и `SqlQueryable` без реализаций БД.
- Extension SDK authoring types, decorators, base classes, widget contracts и host API interfaces.
- Module и PlayCanvas script compilation input/output types.
- Ограниченные runtime command envelopes и универсальные канонизируемые descriptors runtime-схем.
- Ограниченные server-only envelopes событий PlayCanvas runtime.
- Строгие сериализуемые published-source locks с неизменяемыми revision, безопасными относительными путями и SHA-256 file digest.
- Multi-source locks композиции публикаций с точными неизменяемыми publication revision и hash, замкнутыми dependency graph, детерминированным dependency-first порядком, порядком connector, состоянием доступа и политикой pinned или track.
- Явные контракты связей metahub source для read-only linked источников и семантики detached copy или fork только через preview/merge, с remapping идентификаторов UUID v7.
- Manifest suite-архива с независимой версией архива, верхнеуровневыми source locks, точными dependency locks и корнями metahub, явными composition locks приложений, состояниями категорий данных, ограничениями файлов, безопасными путями, revision артефактов и SHA-256 каждого файла. Схема manifest не разбирает ZIP и не выполняет авторизацию.
- Renderer metadata и UI-extension manifests с локализованными labels, поддерживаемыми slots, возможностями отображения, metadata совместимости и optional declarations host-сервисов.
- Необязательный аутентифицированный Ringo messaging client, внедряемый host для PlayCanvas, с ограниченными provider/conversation/message DTO. Workspace и sender identity и credentials остаются у host.

Эти metadata-контракты только описывают данные и не предоставляют identity, authorization или доступ к данным. Реализации renderer и UI-компоненты находятся вне package. MMOOMM economy, mining, flight/camera, Visual Linkup Lab, multiplayer policy, compiler/runtime implementations, SQL helpers и Platformo storage/auth/UI packages намеренно исключены. Runtime manifest `metadata` остаётся открытым нейтральным JSON object; package не интерпретирует product-specific keys.

## Композиция публикаций и связи источников

`PublishedMetahubSourceGraphLock` закрепляет каждый источник через UUID v7 source, metahub, publication и publication-version, namespace, owner, точный SHA-256 snapshot и точные dependency locks. Корни задают полный набор включённых зависимостей. Отсутствующие или несовпадающие ревизии зависимостей, циклы, повторяющиеся namespaces и недостижимые source records отклоняются.

`PublicationCompositionLock` добавляет connector/link origin и порядок, состояние доступа к источнику и политику обновления `pinned` или `track`. Нормализация возвращает детерминированный dependency-first порядок. Сам lock всегда содержит точную неизменяемую ревизию; `track` задаёт политику для последующего явного обновления lock, а не плавающую ревизию. Пустой lock с `null` для default-layout link обозначает независимое приложение.

`metahubSourceRelationshipSchema` различает `linked`, `copy` и `fork`. Linked-источники доступны только для чтения и могут быть pinned или tracked. Copy отделяется от источника; fork принимает upstream-изменения только через явный preview и merge. Copy и fork используют новые UUID v7. Перед применением consumer обязан сверить mapping со всеми идентификаторами точного snapshot; схема дополнительно проверяет metahub IDs из source graph.

## Manifest suite-архива

`suiteArchiveManifestSchema` версионирует архив независимо от версий metahub schema и template. Manifest содержит `sourceLocks`, точные source records в `metahubs`, `metahubRootSourceIds`, а также `sourceKind` и полный `sourceCompositionLock` каждого приложения. Для независимого приложения передаётся явный пустой composition lock; приложение из публикации должно включать точные источники. Состояния категорий явно различают пустые, исключённые и содержащие данные категории. Контракт описывает только manifest и digest файлов; разбор байтов архива, авторизация и политика импорта принадлежат host.

Необязательный `applicationLinks` объявляет связи приложений внутри suite по archive-local ключам `consumerApplicationKey` и `providerApplicationKey`. Новые связи используют `messaging.conversations` версии контракта `2`; reader также принимает ранее созданные связи версии `1` в `archiveVersion: 1`. Оба разных endpoint-приложения должны быть в одном manifest. Это поле не меняет `archiveVersion: 1`: старые manifest без него остаются допустимыми и не объявляют связей. Host importer разрешает ключи в targets текущего импорта и создаёт связи при атомарной активации.

## Контракты переноса данных

`suiteDataTransferManifestSchema` — отдельный строгий контракт `dataTransferVersion: 1` для разрешённых seed и выбранных runtime-наборов. Он не меняет форму suite archive `archiveVersion: 1`, версии metahub schema или template. Идентификатор snapshot связывает перенос данных с одним приложением и точным configuration release (`releaseVersion`, `sourceKind` и `snapshotHash` релиза). Перед импортом host сравнивает эту привязку с release, разобранным из вложенного configuration archive. Каждый набор объявляет исходный ID набора, категорию, ID/версию/fingerprint схемы, исходную область, символическое отображение целевой области, число записей и байтов и сохраняемую карту переназначения UUID v7. `recordOwnerFieldMapping` задаёт поле владельца записи, исходную область владельца и доверенную символическую роль целевого владельца; значение `null` явно обозначает записи без владельца на уровне строки. Доверенный allowlist отдельно определяет, разрешены ли такие записи. Reference mappings задают source/target поля и точную идентичность приложения/набора; непереназначаемая ненулевая ссылка должна блокировать импорт. Пустые выбранные наборы и приложения без выбранных строк представляются нулевыми итогами и без JSONL-файла. JSONL-файлы имеют безопасные пути `data/*.jsonl`, UTF-8, число записей, размер и SHA-256. Runtime-наборы требуют snapshot с `repeatable-read`.

Host обязан передать `suiteDataTransferAllowlistSchema` из доверенной конфигурации и вызвать `validateSuiteDataTransferManifestAllowlist`. Каждая доверенная запись allowlist содержит закрытый ограниченный `recordSchema`; для каждого исходного поля задаётся доверенное целевое имя, а переназначения ID и ссылок должны точно совпадать с этой картой. `validateSuiteDataTransferRecords` проверяет обязательные поля, скалярные типы, форматы UUID, длину строк и числовые границы, а также отклоняет неизвестные поля. Manifest не может выдать себе разрешение или передать целевые ID области/пользователя. Контракт не поддерживает assets, identity/permissions, credentials или secrets; он не разбирает ZIP и JSONL-фрейминг, не авторизует доступ, не выполняет staging и не ведёт журнал импорта. Host обязан проверить реальные хеши и число строк, проверить каждую разобранную JSONL-запись по доверенной схеме и хранить карту ID для повторных попыток.

`suiteDataTransferPackageSchema` задаёт отдельную строгую оболочку `packageVersion: 1`: один вложенный configuration-only ZIP suite archive v1, data-transfer manifest для каждого приложения и JSONL-файлы. Форма suite archive v1 остаётся без изменений. Для каждого приложения путь manifest выводится из UUID v7 исходного приложения и задаются точные привязки к release и source snapshot: ID снимка, ID исходного снимка, его hash и режим согласованности должны совпадать с вложенным data manifest. Пути JSONL находятся в каталоге этого приложения. Каждая запись инвентаря содержит безопасный путь, несжатый и сжатый размер и SHA-256. Схема отклоняет повторные или неизвестные ссылки на приложения, повторные/конфликтующие пути, traversal, неверные хеши, несовпадение итогов и превышение лимитов.

Ограничения package: до 1 000 приложений, 4 096 JSONL-файлов, 1 000 000 записей, 256 MiB учтённых несжатых данных и 512 MiB сжатых данных. Корневой `manifest.json` и каждый per-application data manifest ограничены 4 MiB; они и служебные байты ZIP не входят в инвентарь, поэтому host отдельно ограничивает их фактические размеры. `validateSuiteDataTransferPackageBindings` сверяет приложение, точную идентичность source snapshot, data manifest, ссылки наборов, JSONL-инвентарь и release-binding с точной картой релизов из вложенного configuration archive. Helper проверяет метаданные, но не читает ZIP, не подтверждает фактические хеши/размеры и не валидирует JSONL-строки. Host проверяет байты, разбирает и валидирует вложенный suite v1, передаёт доверенную карту релизов и отклоняет поля/значения вне закреплённой схемы до применения данных. Целевые ID и разрешения разрешаются только на стороне host.

## Необязательный PlayCanvas Ringo client

Framework-neutral capability импортируется из `@teknokomo/platformo-react-contracts/playcanvas/ringo`. Основные API: `PlayCanvasRingoClient`, DTO `PlayCanvasRingoProvider`, `PlayCanvasRingoConversation`, `PlayCanvasRingoMessage`, `PlayCanvasRingoAttachment` и `PlayCanvasRingoPage<T>`. Клиент предоставляет `listProviders`, `listConversations`, `listMessages`, `createConversation`, `sendMessage` и `downloadAttachment`. Список providers сохраняет массивный формат backend; conversations и messages возвращаются страницами `{ items, nextCursor }`.

Входные данные повторяют Platformo Ringo routes: cursor, limit и необязательный locale `en`/`ru`; `providerApplicationId` при создании conversation; `conversationId`, `content` и UUID v7 `idempotencyKey` при отправке. К сообщению можно приложить один файл до 5 MiB: JPEG, PNG, WebP, PDF или обычный текст. Trusted host задаёт приложение, authenticated actor и workspace, передаёт ключ в заголовке `Idempotency-Key` и отправляет content с необязательным вложением в authenticated host API. Контракт browser client не содержит actor/user/workspace identity и token полей; resource IDs, необходимые для операций с provider и conversation, сохраняются. Пользовательские сообщения и созданные сервером события миссий/организаций представлены разными строгими вариантами. Host преобразует backend sender identity в `self`, `other` или `system`, удаляет sender user IDs и workspace IDs, сохраняя display labels provider и conversation. Массив provider и страницы conversations/messages ограничены 100 элементами.

UI extension может объявить `optionalHostServices: ['ringo.messaging.v2']`; reader также принимает ранее созданные объявления `ringo.messaging.v1`, но новые manifest должны запрашивать v2. `UiExtensionRuntimeContext.ringo` необязателен, поскольку host может не предоставлять capability. Declaration не выдаёт разрешений и не гарантирует наличие сервиса. В этом package нет Ringo panel или product-specific UI model.

## Установка

На этом этапе extraction используются fixed-revision Git dependencies; публикация в npm не выполняется. Consumer manifest может содержать:

```json
{
  "dependencies": {
    "@teknokomo/platformo-react-contracts": "git+https://github.com/teknokomo/universo-platformo-react-contracts.git#<commit-sha>"
  }
}
```

У package нет `prepare`, `preinstall` или `postinstall`. Consumers используют закоммиченный `dist/` и не запускают TypeScript build при установке. Zod — точная runtime dependency (`4.6.7`) для потребителей экспортируемых schemas.

## Browser adapter ABI

Контракт `./playcanvas/host` предоставляет точный namespace PlayCanvas engine, принадлежащий host, как непрозрачное поле `engine: object` в `PlayCanvasHostAdapterContext`. Версия этого host contract — `3`. Нейтральный `PlayCanvasBrowserAdapterDescriptor` содержит версию ABI adapter, `productId`, `productVersion`, `protocolVersion`, `schemaFingerprint` и SHA-256 `artifactHash` в виде 64-символьной hex-строки в нижнем регистре. Для проверки недоверенных descriptor данных экспортируется строгая `playCanvasBrowserAdapterDescriptorSchema`: она отклоняет неизвестные поля и некорректные хеши. `BrowserAdapter` объединяет проверенный descriptor с lifecycle host adapter. Версия ABI adapter меняется независимо от host contract и не меняет project, runtime-manifest, metahub или template schemas.

## Проекция runtime-сцены

Нейтральный package contracts не интерпретирует product metadata. Trusted product adapter может реализовать `PlayCanvasRuntimeSceneResolver` и преобразовать проверенные manifest metadata в `PlayCanvasRuntimeSceneConfig`; host получает только общую геометрию объектов и параметры выбора, не зная product-specific metadata keys. Роли объектов, движение и runtime-настройки остаются в конфигурации продукта. Это только TypeScript boundary: сохранённая manifest schema не добавляется и не версионируется.

## Политика runtime-комнаты

`PlayCanvasRuntimeRoomPolicyFactory` — нейтральный контракт для передачи правил комнаты доверенному серверному host. Фабрика получает проверенный `PlayCanvasRuntimeRoomContext` (идентификаторы приложения и scope, режим доступа, необязательные идентификаторы публикации/workspace/конфигурации, метаданные совместимости продукта, проекцию сцены и непрозрачную конфигурацию продукта) и `PlayCanvasRuntimeRoomCapabilities`. Host предоставляет генерацию UUIDv7, время, конструкторы Schema и регистрацию её полей, обновление состояния, обработку переподключения и рассылки. Политика создаёт собственную форму состояния с этими конструкторами; контракт не предписывает Schema и не сериализует внутренние данные host.

Код продукта может реализовать `PlayCanvasRuntimeRoomIdentityResolver`, чтобы преобразовать непрозрачный `productConfiguration` в стабильную конфигурацию идентичности комнаты. Platformo получает только результат resolver и не должен знать product-specific keys.

## Runtime command и schema-контракты

Root export предоставляет `createRuntimeCommandEnvelopeSchema` и `parseRuntimeCommandEnvelope` для ограниченного browser input. Запрос содержит строгий UUID v7 `operationId`, общий scope `runtime` или `session`, имя команды из allowlist host и ограниченный JSON payload; command и result JSON ограничены 16 KiB. `parseRuntimeCommandResult` проверяет ответы accepted, completed и rejected. Поля identity, workspace, role, permissions, control и product revision запрещены; сервер передаёт отдельный `AuthorizedRuntimeCommandContext` только после authentication и authorization. Существующий `PlayCanvasWidgetDataClient` остаётся API для authenticated HTTP-запросов и query cache.

`RuntimeSchemaDescriptor` использует нейтральное дерево схем с лимитом 64 KiB. `canonicalRuntimeJson(descriptor)` рекурсивно сортирует ключи объектов и сохраняет порядок массивов. Например, ключ точного совпадения схемы — `{ schemaId, schemaVersion, fingerprint }`, где `fingerprint` — lowercase SHA-256 от UTF-8 canonical JSON. Одинаковые ключи означают одинаковый descriptor; для разных версий host может применять отдельные правила совместимости. Версия формата descriptor и fingerprint не меняют версии metahub или template schemas.

`PlayCanvasRuntimeRoomPolicy.onHostEvent` — необязательный server-only hook, отдельный от `onMessage`. Строгий envelope `PlayCanvasRuntimeHostEvent` содержит `contractVersion: 1`, canonical UUID v7 `operationId`, ограниченные canonical-имена `eventType` и `aggregateType`, непустой `aggregateId` с лимитом 128 символов, RFC 3339 UTC `occurredAt` с окончанием `Z` и plain JSON object payload размером до 16 KiB. `parsePlayCanvasRuntimeHostEvent` проверяет envelope и отклоняет неизвестные поля верхнего уровня. Нейтральный контракт проверяет формат имени события; product hook обязан отклонять event types и payload shapes, которые явно не поддерживает. Browser client не может вызвать этот hook через `onMessage` или `PlayCanvasHostBridge`.

DTO авторизованного участника `PlayCanvasRuntimeRoomClient` содержит только `sessionId`, nullable `userId` и `displayName`, `canControl` и функцию `send`. Политика задаёт hooks создания, входа, потери соединения, переподключения, выхода, сообщения, события host, такта и завершения; hooks входа, потери соединения, переподключения, выхода, сообщения и события host могут быть асинхронными. Типы сообщений — произвольные строки с непрозрачными payload, поэтому host не интерпретирует продуктовые сообщения. `resolveParticipantContext` возвращает непрозрачное значение, принадлежащее продукту, либо `null`; host не анализирует его структуру. Browser bridge также передаёт произвольные имена сообщений и непрозрачные payload. Пакет задаёт только ABI: реализация runtime-комнаты и изменения сохранённой схемы или её версии не добавляются.

## Использование

```ts
import { playCanvasRuntimeManifestSchema, type PlayCanvasRuntimeManifest } from '@teknokomo/platformo-react-contracts/playcanvas/projects'
import { AtServer, ExtensionModule } from '@teknokomo/platformo-react-contracts/extension-sdk'
import type { ModuleContext } from '@teknokomo/platformo-react-contracts/extension-sdk/types'
import type { DbExecutor } from '@teknokomo/platformo-react-contracts/database'
import type { ModuleCompilationInput } from '@teknokomo/platformo-react-contracts/modules/compilation'

const manifest: PlayCanvasRuntimeManifest = playCanvasRuntimeManifestSchema.parse(input)

class ExampleModule extends ExtensionModule<ModuleContext> {
  @AtServer()
  read() {
    return this.ctx.records.list('example')
  }
}
```

Decorator syntax используется в module authoring sources, компилируемых trusted module compiler. Обычным application bundles не нужно включать decorators.

CommonJS consumers используют те же subpaths через `require()`:

```js
const { playCanvasProjectSchema } = require('@teknokomo/platformo-react-contracts/playcanvas/projects')
const { AtClient } = require('@teknokomo/platformo-react-contracts/extension-sdk/decorators')
```

## Export map

| Subpath                      | Поверхность                                                                       |
| ---------------------------- | --------------------------------------------------------------------------------- |
| `.`                          | Все одобренные нейтральные контракты, включая source locks и renderer/UI metadata |
| `./playcanvas/projects`      | PlayCanvas contracts, schemas, constants и validation helpers                     |
| `./playcanvas/host`          | Host bridge, adapter lifecycle, scene и host contracts                            |
| `./playcanvas/ringo`         | DTO и client для необязательного authenticated host-injected Ringo messaging      |
| `./database`                 | `DbExecutor` и `SqlQueryable`                                                     |
| `./extensions`               | Renderer/UI-extension metadata и optional host service declarations               |
| `./publication`              | Неизменяемые source locks и упорядоченные locks композиции публикаций             |
| `./archive`                  | Ограниченные контракты manifest suite-архива                                      |
| `./authoring`                | Нейтральные generator и source relationship contracts linked/copy/fork            |
| `./extension-sdk`            | SDK types, decorators, base classes, widget и API contracts                       |
| `./extension-sdk/types`      | Runtime context и metadata types                                                  |
| `./extension-sdk/decorators` | `AtServer`, `AtClient`, `AtServerAndClient`, `OnEvent`                            |
| `./extension-sdk/apis/*`     | Отдельные records, ledgers, metadata, HTTP, state, log и i18n interfaces          |
| `./modules/compilation`      | Module и script compilation input/output contracts                                |
| `./package.json`             | Package metadata                                                                  |

Каждый code subpath имеет conditional `types`, `import` и `require` targets.

## Разработка

Требуется Node.js `>=22.12.0` и pnpm `12.4.1`.

```sh
pnpm install
pnpm build
pnpm test
pnpm lint
pnpm format:check
```

`pnpm check` запускает typecheck, build, tests, lint и format verification. `pnpm clean` удаляет `dist/`; пересоберите его перед проверкой package exports. Репозиторий намеренно отслеживает `dist/`, потому что Git consumers не должны запускать install-time build.

## Лицензия

[Omsk Open License 0.2.0](LICENSE.md).
