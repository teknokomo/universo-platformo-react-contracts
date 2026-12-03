# @teknokomo/platformo-react-contracts

Потребительские контракты Universo MMOOMM PlayCanvas и Platformo. Версия `0.1.0` содержит только нейтральную поверхность Phase 1A extraction и поставляет prebuilt CommonJS, ESM и TypeScript declarations.

## Область

- PlayCanvas project, scene, asset, script, binding, generated-artifact, sourcefile, snapshot и runtime-manifest контракты.
- Узкие `PlayCanvasHostBridge` DTO, доступные опубликованным scripts.
- `DbExecutor` и `SqlQueryable` без реализаций БД.
- Extension SDK authoring types, decorators, base classes, widget contracts и host API interfaces.
- Module и PlayCanvas script compilation input/output types.

MMOOMM economy, mining, flight/camera, Visual Linkup Lab, multiplayer policy, compiler/runtime implementations, SQL helpers и Platformo storage/auth/UI packages намеренно исключены. Runtime manifest `metadata` остаётся открытым нейтральным JSON object; package не интерпретирует product-specific keys.

## Установка

На этом этапе extraction используются fixed-revision Git dependencies; публикация в npm не выполняется. Consumer manifest может содержать:

```json
{
  "dependencies": {
    "@teknokomo/platformo-react-contracts": "git+https://github.com/teknokomo/universo-platformo-react-contracts.git#<commit-sha>"
  }
}
```

У package нет `prepare`, `preinstall` или `postinstall`. Consumers используют закоммиченный `dist/` и не запускают TypeScript build при установке. Zod — точная runtime dependency (`4.6.7`) для потребителей PlayCanvas schemas.

## Browser adapter ABI

Контракт `./playcanvas/host` предоставляет точный namespace PlayCanvas engine, принадлежащий host, как непрозрачное поле `engine: object` в `PlayCanvasHostAdapterContext`. Версия этого host contract — `2`. Нейтральный `PlayCanvasBrowserAdapterDescriptor` содержит версию ABI adapter, `productId`, `productVersion`, `protocolVersion`, `schemaFingerprint` и SHA-256 `artifactHash` в виде 64-символьной hex-строки в нижнем регистре. Для проверки недоверенных descriptor данных экспортируется строгая `playCanvasBrowserAdapterDescriptorSchema`: она отклоняет неизвестные поля и некорректные хеши. `BrowserAdapter` объединяет проверенный descriptor с lifecycle host adapter. Версия ABI adapter меняется независимо от host contract и не меняет project, runtime-manifest, metahub или template schemas.

## Проекция runtime-сцены

Нейтральный package contracts не интерпретирует product metadata. Trusted product adapter может реализовать `PlayCanvasRuntimeSceneResolver` и преобразовать проверенные manifest metadata в `PlayCanvasRuntimeSceneConfig`; host получает нейтральный DTO и не знает product-specific metadata keys. Проекция может содержать объекты сцены, идентификаторы управляемого и целевого объектов, скорость движения и расстояние для intent. Это только TypeScript boundary: сохранённая manifest schema не добавляется и не версионируется.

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

| Subpath                      | Поверхность                                                              |
| ---------------------------- | ------------------------------------------------------------------------ |
| `.`                          | Все одобренные exports Phase 1A                                          |
| `./playcanvas/projects`      | PlayCanvas contracts, schemas, constants и validation helpers            |
| `./playcanvas/host`          | Host bridge, adapter lifecycle, scene и host contracts                   |
| `./database`                 | `DbExecutor` и `SqlQueryable`                                            |
| `./extension-sdk`            | SDK types, decorators, base classes, widget и API contracts              |
| `./extension-sdk/types`      | Runtime context и metadata types                                         |
| `./extension-sdk/decorators` | `AtServer`, `AtClient`, `AtServerAndClient`, `OnEvent`                   |
| `./extension-sdk/apis/*`     | Отдельные records, ledgers, metadata, HTTP, state, log и i18n interfaces |
| `./modules/compilation`      | Module и script compilation input/output contracts                       |
| `./package.json`             | Package metadata                                                         |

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
