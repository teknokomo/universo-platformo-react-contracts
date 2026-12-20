# @teknokomo/platformo-react-contracts

Consumer-safe contracts for Universo MMOOMM PlayCanvas and Platformo. Version `0.1.0` contains the neutral extraction surface and additive source-lock, publication-composition, suite-archive, and renderer/UI-extension metadata contracts; it ships prebuilt CommonJS, ESM, and TypeScript declarations.

## Scope

- PlayCanvas project, scene, asset, script, binding, generated-artifact, sourcefile, snapshot, and runtime-manifest contracts.
- The narrow `PlayCanvasHostBridge` DTOs exposed to published scripts, with opaque named-message transport and generic plane picking.
- `DbExecutor` and `SqlQueryable` interfaces, without database implementations.
- Extension SDK authoring types, decorators, base classes, widget contracts, and host API interfaces.
- Module and PlayCanvas script compilation input/output types.
- Bounded runtime command envelopes and generic, canonicalizable runtime schema descriptors.
- Bounded, server-only PlayCanvas runtime host-event envelopes.
- Strict serializable published-source locks with immutable revisions, safe relative paths, and SHA-256 file digests.
- Multi-source publication-composition locks with exact immutable publication revisions and hashes, dependency closure, deterministic dependency-first order, connector ordering, access state, and pinned or tracked update policy.
- Explicit metahub source relationship contracts for read-only linked sources and detached copy or preview-merge-only fork semantics, with UUID v7 identity remapping.
- Suite archive manifests with independent archive versioning, top-level source locks, exact metahub dependency locks and roots, explicit application composition locks, data-category states, bounded files, safe paths, artifact revisions, and per-file SHA-256 hashes. The manifest schema does not parse ZIP bytes or perform authorization.
- Renderer metadata and UI-extension manifests with localized labels, supported slots, presentation capabilities, compatibility metadata, and optional host service declarations.
- An optional, authenticated host-injected PlayCanvas Ringo messaging client with bounded provider, conversation, and message DTOs. Workspace and sender identity fields and credentials stay host-owned.

These metadata contracts are declarations only; they do not grant identity, authorization, or data access. Renderer implementations and UI components remain outside this package. MMOOMM economy, mining, flight/camera, Visual Linkup Lab, multiplayer policy, compiler/runtime implementations, SQL helpers, and Platformo storage/auth/UI packages are intentionally excluded. Runtime manifest `metadata` remains an open neutral JSON object; this package does not interpret product-specific keys.

## Publication composition and source relationships

`PublishedMetahubSourceGraphLock` pins each source by UUID v7 source, metahub, publication, and publication-version identifiers, namespace, owner, exact snapshot SHA-256, and exact dependency locks. Its roots define the complete included dependency closure. Missing or mismatched dependency revisions, cycles, duplicate namespaces, and unreachable source records fail validation.

`PublicationCompositionLock` adds connector/link origin and order, source access state, and `pinned` or `track` update policy. Normalization returns a deterministic dependency-first source order. The lock itself always records an exact immutable revision; `track` is policy for a later explicit lock update, not a floating revision. An empty lock with a null default-layout link represents an independent application.

`metahubSourceRelationshipSchema` distinguishes `linked`, `copy`, and `fork`. Linked sources are read-only and can be pinned or tracked. Copies are detached; forks accept upstream changes only through an explicit preview-and-merge flow. Copy and fork mappings use fresh UUID v7 targets. A consumer must validate the mapping against every identity in the locked snapshot before applying it; the schema can additionally verify the metahub identities present in the source graph.

## Suite archive manifest

The optional `applicationLinks` array declares suite-internal application links by archive-local `consumerApplicationKey` and `providerApplicationKey`. New links use the `messaging.conversations` capability at contract version `2`; the reader also accepts previously emitted version `1` links under `archiveVersion: 1`. Both distinct endpoint applications must appear in the same manifest, and duplicate declarations are rejected. This additive field keeps `archiveVersion: 1`: earlier version 1 manifests that omit it remain valid and declare no application links. The schema validates declarations only; the host importer resolves keys to targets staged by that import and creates links during its atomic activation.

`suiteArchiveManifestSchema` keeps archive versioning independent from metahub schema and template versions. The manifest carries `sourceLocks`, exact `metahubs` source records, `metahubRootSourceIds`, and each application's `sourceKind` plus complete `sourceCompositionLock`. Independent applications use an explicit empty composition lock; publication-backed applications must include their exact sources. Data categories state explicitly when data is empty, omitted, or present. This contract describes the manifest and file digests only; archive byte parsing, authorization, and import policy belong to the host.

## Suite data-transfer manifest

`suiteDataTransferManifestSchema` is a separate, strict `dataTransferVersion: 1` contract for allowlisted seed and selected-runtime datasets. It does not change `archiveVersion: 1`, the suite archive v1 schema, metahub schema versions, or template versions. Its snapshot identity links the data capture to one source application and exact configuration release (`releaseVersion`, `sourceKind`, and release `snapshotHash`). The host must compare this binding with the parsed release in the nested configuration archive before import. Each dataset declares its source dataset ID, category, schema ID/version/fingerprint, source scope, symbolic target-scope mapping, record and byte counts, and persisted UUID v7 remapping policy. `recordOwnerFieldMapping` identifies a row's owner field, source owner scope, and trusted symbolic target owner role; `null` explicitly declares rows with no record-level owner. The trusted allowlist separately controls whether ownerless rows are permitted. Reference mappings name source and target fields plus the referenced application/dataset identity; non-null references that cannot be remapped must fail the import. Empty selected datasets and applications with no selected rows are represented with zero counts and no JSONL data file. Files are safe `data/*.jsonl` paths with UTF-8 JSONL kind, source file and dataset IDs, record counts, byte sizes, and SHA-256 digests. Selected-runtime datasets require a repeatable-read snapshot.

The host must supply `suiteDataTransferAllowlistSchema` data from trusted configuration and call `validateSuiteDataTransferManifestAllowlist` before accepting a dataset. Every trusted allowlist entry includes a closed, bounded `recordSchema`; each source field has one trusted target name, and ID/reference remaps must match that mapping. `validateSuiteDataTransferRecords` checks required fields, scalar types, UUID formats, string lengths, numeric bounds, and rejects unknown fields. The archive cannot grant itself an allowlist entry or supply target scope/principal IDs: only the host resolves the declared symbolic mapping roles. The contract does not include asset, identity/permission, credential, or secret categories, and does not parse ZIP bytes or JSONL framing, authorize access, stage records, or provide an import journal. Hosts must independently verify each file's hash and row count, validate every parsed row against the trusted allowlisted record schema, and persist the operation-scoped ID mapping for retry safety.

## Suite data-transfer package

`suiteDataTransferPackageSchema` defines a separate, strict `packageVersion: 1` wrapper for one nested configuration-only suite archive v1 ZIP plus per-application data-transfer manifest and JSONL files. It keeps the suite archive v1 manifest byte/API shape unchanged. Each source application has one manifest path derived from its UUID v7 ID and exact release and source-snapshot bindings; the snapshot ID, source snapshot ID/hash, and consistency mode must match the nested data manifest. Each JSONL inventory path is rooted under that same application ID. Every payload entry declares a safe exact path, uncompressed and compressed byte sizes, and lowercase SHA-256. The wrapper rejects duplicate or undeclared application references, duplicate/case-colliding paths, unsafe paths, mismatched totals, excess counts/bytes/records, and compression ratios above the suite archive limit.

The package limits at most 1,000 applications, 4,096 JSONL files, 1,000,000 rows, 256 MiB of inventoried uncompressed payload, and 512 MiB of inventoried compressed payload. The root `manifest.json` and each per-application data manifest are limited to 4 MiB; the `files` inventory and totals exclude the root manifest and ZIP container overhead, so the host must enforce those limits on actual bytes as well. `validateSuiteDataTransferPackageBindings` cross-checks each application, exact source snapshot identity, data manifest, dataset reference, JSONL inventory, and release binding against the exact release map parsed from the nested configuration archive. The helper validates metadata only: it does not read ZIP entries, verify actual bytes against hashes, prove the nested ZIP is configuration-only, or validate JSONL rows. The host must verify actual hashes and sizes, parse and validate the nested suite v1 archive, provide the trusted release map, and reject row fields or values outside the pinned dataset schema before applying data. Target IDs and permissions are resolved by the host and are not represented in this package contract.

## Optional PlayCanvas Ringo client

Import the framework-neutral capability from `@teknokomo/platformo-react-contracts/playcanvas/ringo`. The principal API is `PlayCanvasRingoClient`, with `PlayCanvasRingoProvider`, `PlayCanvasRingoConversation`, `PlayCanvasRingoMessage`, `PlayCanvasRingoAttachment`, and `PlayCanvasRingoPage<T>` DTOs. It provides `listProviders`, `listConversations`, `listMessages`, `createConversation`, `sendMessage`, and `downloadAttachment`. Provider listing preserves the backend's array response; conversation and message listing use `{ items, nextCursor }` pages. Conversations expose `isSystemEventStream`; clients must keep those recipient-private system streams read-only and must not offer message sending or participant management for them.

The client input follows Platformo's Ringo routes: cursors, limits, and optional `en`/`ru` locale; `providerApplicationId` for conversation creation; and `conversationId`, `content`, and a UUID v7 `idempotencyKey` for sending. A message may include one bounded attachment (JPEG, PNG, WebP, PDF, or plain text, at most 5 MiB). The trusted host binds the application, authenticated actor, and workspace, maps the idempotency key to the `Idempotency-Key` header, and sends only message content plus the optional attachment to the authenticated host API. Actor/user/workspace identity and token fields are not part of the browser client contract; resource IDs needed for provider and conversation operations remain. User messages and server-authored mission/organization events are distinct strict message variants. The host projects backend sender identity to `self`, `other`, or `system`, omits sender user IDs and workspace IDs, and keeps provider/conversation display names. Provider arrays and conversation/message pages are capped at 100 items.

UI extensions may declare `optionalHostServices: ['ringo.messaging.v2']`; the manifest reader also accepts existing `ringo.messaging.v1` declarations, while new manifests should request v2. `UiExtensionRuntimeContext.ringo` is optional because a host may not provide the capability. The declaration does not grant permission or guarantee availability. This package defines no Ringo panel or product-specific UI model.

## Installation

This extraction stage consumes fixed-revision Git dependencies and does not publish to npm. A consumer manifest can use:

```json
{
  "dependencies": {
    "@teknokomo/platformo-react-contracts": "git+https://github.com/teknokomo/universo-platformo-react-contracts.git#<commit-sha>"
  }
}
```

The package has no `prepare`, `preinstall`, or `postinstall` lifecycle. Consumers use the committed `dist/` output and do not need a TypeScript build step. Zod is an exact runtime dependency (`4.6.7`) for consumers of the exported schemas.

## Browser adapter ABI

The `./playcanvas/host` contract exposes the exact host-owned PlayCanvas engine namespace as opaque `engine: object` on `PlayCanvasHostAdapterContext`. This host contract is version `3`. The neutral `PlayCanvasBrowserAdapterDescriptor` identifies the adapter ABI version, `productId`, `productVersion`, `protocolVersion`, `schemaFingerprint`, and a lowercase 64-character hexadecimal SHA-256 `artifactHash`. Parse untrusted descriptor data with the exported strict `playCanvasBrowserAdapterDescriptorSchema`; it rejects unknown fields and invalid hashes. `BrowserAdapter` combines the parsed descriptor with the host adapter lifecycle. The adapter ABI version evolves independently of the host contract and does not change project, runtime-manifest, metahub, or template schemas.

## Runtime scene projection

Product metadata remains opaque to the neutral contracts package. A trusted product adapter can implement `PlayCanvasRuntimeSceneResolver` to project verified manifest metadata into `PlayCanvasRuntimeSceneConfig`; the host consumes only generic scene object geometry and selection affordances, without knowing product-specific metadata keys. Product object roles, movement settings and runtime tuning remain in product-owned configuration. This is a TypeScript boundary only and does not add or version a persisted manifest schema.

## Runtime room policy

`PlayCanvasRuntimeRoomPolicyFactory` is the product-neutral seam for supplying room rules to a trusted server host. The factory receives a verified `PlayCanvasRuntimeRoomContext` (application and scope identity, access mode, optional publication/workspace/configuration identifiers, product compatibility metadata, scene projection, and opaque product configuration) plus `PlayCanvasRuntimeRoomCapabilities`. The host supplies UUIDv7 generation, time, Schema constructors and field registration, state updates, reconnection handling, and broadcasts. Product policy defines its own state shape with those constructors; the contract does not prescribe or serialize host internals.

`PlayCanvasRuntimeRoomPolicy.onHostEvent` is an optional server-only hook, separate from `onMessage`. Its strict `PlayCanvasRuntimeHostEvent` envelope contains `contractVersion: 1`, a canonical UUID v7 `operationId`, bounded canonical `eventType` and `aggregateType` names, a bounded non-empty `aggregateId`, an RFC 3339 UTC `occurredAt` value ending in `Z`, and a plain JSON object payload capped at 16 KiB. `parsePlayCanvasRuntimeHostEvent` validates the envelope and rejects unknown top-level fields. The neutral contract validates event-name syntax; each product hook must reject event types and payload shapes it does not explicitly support. Browser clients cannot invoke this hook through `onMessage` or `PlayCanvasHostBridge`.

Product code can implement `PlayCanvasRuntimeRoomIdentityResolver` to project stable room identity configuration from opaque `productConfiguration`. Platformo receives only the resolver's result and does not need to know product-specific keys.

## Runtime command and schema contracts

The root export provides `createRuntimeCommandEnvelopeSchema` and `parseRuntimeCommandEnvelope` for bounded browser input. Requests contain a strict UUID v7 `operationId`, a generic `runtime` or `session` scope, a host-supported command name, and a bounded JSON payload; command and result JSON is capped at 16 KiB. `parseRuntimeCommandResult` validates accepted, completed, and rejected replies. Identity, workspace, role, permission, control, and product revision fields are rejected; the server supplies `AuthorizedRuntimeCommandContext` separately after authentication and authorization. The existing `PlayCanvasWidgetDataClient` remains the authenticated HTTP and query-cache API.

`RuntimeSchemaDescriptor` uses a product-neutral schema tree capped at 64 KiB. `canonicalRuntimeJson(descriptor)` sorts object keys recursively and preserves array order. For example, an exact compatibility key is `{ schemaId, schemaVersion, fingerprint }`, where `fingerprint` is the lowercase SHA-256 of the canonical JSON's UTF-8 bytes. Equal keys identify the same descriptor; hosts may apply separate compatibility rules for different versions. Descriptor format versioning and fingerprints do not change metahub or template schema versions.

The authorized `PlayCanvasRuntimeRoomClient` DTO contains only `sessionId`, nullable `userId` and `displayName`, `canControl`, and a `send` function. Policies define create, join, drop, reconnect, leave, message, tick, and dispose hooks; join, drop, reconnect, leave, message, and host-event hooks may be asynchronous. Message types are arbitrary strings with opaque payloads, so the host does not interpret product messages. `resolveParticipantContext` returns an opaque product-owned value or `null`; the host does not inspect its shape. The browser bridge likewise transports arbitrary named messages and opaque payloads. This package defines the ABI only and includes no room runtime implementation or persisted schema/version change.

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

| Subpath                      | Surface                                                                         |
| ---------------------------- | ------------------------------------------------------------------------------- |
| `.`                          | All approved neutral contracts, including source locks and renderer/UI metadata |
| `./playcanvas/projects`      | PlayCanvas contracts, schemas, constants, and validation helpers                |
| `./playcanvas/host`          | Host bridge, adapter lifecycle, scene and host contracts                        |
| `./playcanvas/ringo`         | Optional authenticated host-injected Ringo messaging DTOs and client            |
| `./database`                 | `DbExecutor` and `SqlQueryable`                                                 |
| `./extensions`               | Renderer and UI-extension metadata, optional host service declarations          |
| `./publication`              | Immutable source locks and ordered publication-composition locks                |
| `./archive`                  | Bounded suite-archive v1, data-transfer manifest v1, and package v1 contracts   |
| `./authoring`                | Neutral generator and linked/copy/fork source relationship contracts            |
| `./extension-sdk`            | SDK types, decorators, base classes, widget and API contracts                   |
| `./extension-sdk/types`      | Runtime context and metadata types                                              |
| `./extension-sdk/decorators` | `AtServer`, `AtClient`, `AtServerAndClient`, and `OnEvent`                      |
| `./extension-sdk/apis/*`     | Individual records, ledgers, metadata, HTTP, state, log, and i18n interfaces    |
| `./modules/compilation`      | Module and script compilation input/output contracts                            |
| `./package.json`             | Package metadata                                                                |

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
