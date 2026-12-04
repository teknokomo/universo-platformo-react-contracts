# @teknokomo/platformo-react-contracts

Consumer-safe contracts for Universo MMOOMM PlayCanvas and Platformo. Version `0.1.0` contains only the neutral Phase 1A extraction surface and ships prebuilt CommonJS, ESM, and TypeScript declarations.

## Scope

- PlayCanvas project, scene, asset, script, binding, generated-artifact, sourcefile, snapshot, and runtime-manifest contracts.
- The narrow `PlayCanvasHostBridge` DTOs exposed to published scripts, with opaque named-message transport and generic plane picking.
- `DbExecutor` and `SqlQueryable` interfaces, without database implementations.
- Extension SDK authoring types, decorators, base classes, widget contracts, and host API interfaces.
- Module and PlayCanvas script compilation input/output types.

MMOOMM economy, mining, flight/camera, Visual Linkup Lab, multiplayer policy, compiler/runtime implementations, SQL helpers, and Platformo storage/auth/UI packages are intentionally excluded. Runtime manifest `metadata` remains an open neutral JSON object; this package does not interpret product-specific keys.

## Installation

This extraction stage consumes fixed-revision Git dependencies and does not publish to npm. A consumer manifest can use:

```json
{
  "dependencies": {
    "@teknokomo/platformo-react-contracts": "git+https://github.com/teknokomo/universo-platformo-react-contracts.git#<commit-sha>"
  }
}
```

The package has no `prepare`, `preinstall`, or `postinstall` lifecycle. Consumers use the committed `dist/` output and do not need a TypeScript build step. Zod is an exact runtime dependency (`4.6.7`) for consumers of the PlayCanvas schemas.

## Browser adapter ABI

The `./playcanvas/host` contract exposes the exact host-owned PlayCanvas engine namespace as opaque `engine: object` on `PlayCanvasHostAdapterContext`. This host contract is version `3`. The neutral `PlayCanvasBrowserAdapterDescriptor` identifies the adapter ABI version, `productId`, `productVersion`, `protocolVersion`, `schemaFingerprint`, and a lowercase 64-character hexadecimal SHA-256 `artifactHash`. Parse untrusted descriptor data with the exported strict `playCanvasBrowserAdapterDescriptorSchema`; it rejects unknown fields and invalid hashes. `BrowserAdapter` combines the parsed descriptor with the host adapter lifecycle. The adapter ABI version evolves independently of the host contract and does not change project, runtime-manifest, metahub, or template schemas.

## Runtime scene projection

Product metadata remains opaque to the neutral contracts package. A trusted product adapter can implement `PlayCanvasRuntimeSceneResolver` to project verified manifest metadata into `PlayCanvasRuntimeSceneConfig`; the host consumes only generic scene object geometry and selection affordances, without knowing product-specific metadata keys. Product object roles, movement settings and runtime tuning remain in product-owned configuration. This is a TypeScript boundary only and does not add or version a persisted manifest schema.

## Runtime room policy

`PlayCanvasRuntimeRoomPolicyFactory` is the product-neutral seam for supplying room rules to a trusted server host. The factory receives a verified `PlayCanvasRuntimeRoomContext` (application and scope identity, access mode, optional publication/workspace/configuration identifiers, product compatibility metadata, scene projection, and opaque product configuration) plus `PlayCanvasRuntimeRoomCapabilities`. The host supplies UUIDv7 generation, time, Schema constructors and field registration, state updates, reconnection handling, and broadcasts. Product policy defines its own state shape with those constructors; the contract does not prescribe or serialize host internals.

Product code can implement `PlayCanvasRuntimeRoomIdentityResolver` to project stable room identity configuration from opaque `productConfiguration`. Platformo receives only the resolver's result and does not need to know product-specific keys.

The authorized `PlayCanvasRuntimeRoomClient` DTO contains only `sessionId`, nullable `userId` and `displayName`, `canControl`, and a `send` function. Policies define create, join, drop, reconnect, leave, message, tick, and dispose hooks; join, drop, reconnect, leave, and message hooks may be asynchronous. Message types are arbitrary strings with opaque payloads, so the host does not interpret product messages. `resolveParticipantContext` returns an opaque product-owned value or `null`; the host does not inspect its shape. The browser bridge likewise transports arbitrary named messages and opaque payloads. This package defines the ABI only and includes no room runtime implementation or persisted schema/version change.

## Usage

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

Decorator syntax belongs in module authoring sources compiled by the trusted module compiler. Ordinary application bundles do not need to enable decorators.

CommonJS consumers use the same subpaths through `require()`:

```js
const { playCanvasProjectSchema } = require('@teknokomo/platformo-react-contracts/playcanvas/projects')
const { AtClient } = require('@teknokomo/platformo-react-contracts/extension-sdk/decorators')
```

## Export map

| Subpath                      | Surface                                                                      |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `.`                          | All approved Phase 1A exports                                                |
| `./playcanvas/projects`      | PlayCanvas contracts, schemas, constants, and validation helpers             |
| `./playcanvas/host`          | Host bridge, adapter lifecycle, scene and host contracts                     |
| `./database`                 | `DbExecutor` and `SqlQueryable`                                              |
| `./extension-sdk`            | SDK types, decorators, base classes, widget and API contracts                |
| `./extension-sdk/types`      | Runtime context and metadata types                                           |
| `./extension-sdk/decorators` | `AtServer`, `AtClient`, `AtServerAndClient`, and `OnEvent`                   |
| `./extension-sdk/apis/*`     | Individual records, ledgers, metadata, HTTP, state, log, and i18n interfaces |
| `./modules/compilation`      | Module and script compilation input/output contracts                         |
| `./package.json`             | Package metadata                                                             |

Every code subpath has conditional `types`, `import`, and `require` targets.

## Development

Requires Node.js `>=22.12.0` and pnpm `12.4.1`.

```sh
pnpm install
pnpm build
pnpm test
pnpm lint
pnpm format:check
```

`pnpm check` runs typecheck, build, tests, lint, and format verification. `pnpm clean` removes `dist/`; rebuild it before testing package exports. The repository intentionally tracks `dist/` because Git consumers must not run an install-time build.

## License

[Omsk Open License 0.2.0](LICENSE.md).
