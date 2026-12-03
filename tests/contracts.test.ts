import { describe, expect, expectTypeOf, it } from 'vitest'
import type { DbExecutor, SqlQueryable } from '@teknokomo/platformo-react-contracts/database'
import type { CanvasPickResult, PlayCanvasHostBridge, PlayCanvasVector3Like } from '@teknokomo/platformo-react-contracts/playcanvas/host'
import type {
  CompiledModuleArtifact,
  ModuleCompilationInput,
  ModuleManifest,
  ScriptAssetEsmCompilationInput
} from '@teknokomo/platformo-react-contracts/modules/compilation'

const manifest: ModuleManifest = {
  className: 'ExampleModule',
  sdkApiVersion: '0.1.0',
  moduleRole: 'module',
  sourceKind: 'embedded',
  capabilities: ['records.read'],
  methods: [{ name: 'read', target: 'server' }]
}

const compilationInput: ModuleCompilationInput = {
  codename: 'example',
  sourceCode: 'export default class ExampleModule {}',
  sdkApiVersion: '0.1.0',
  sharedLibraries: {
    helpers: { codename: 'helpers', sourceCode: 'export const value = 1' }
  }
}

const scriptInput: ScriptAssetEsmCompilationInput = {
  sourceCode: "import { Script } from 'playcanvas'; export default class Control extends Script {}",
  diagnosticFileName: 'control.mjs'
}

const artifact: CompiledModuleArtifact = {
  manifest,
  serverBundle: 'server',
  clientBundle: 'client',
  checksum: 'a'.repeat(64)
}

describe('neutral cross-package contracts', () => {
  it('types database executors as SQL-queryable without database runtime dependencies', () => {
    const executor: DbExecutor = {
      async query<T = unknown>(_sql: string, _parameters?: unknown[]): Promise<T[]> {
        return []
      },
      async transaction<T>(_callback: (nested: DbExecutor) => Promise<T>): Promise<T> {
        throw new Error('Not implemented in contract test')
      },
      isReleased: () => false
    }

    expectTypeOf(executor).toMatchTypeOf<SqlQueryable>()
    expect(executor.isReleased()).toBe(false)
  })

  it('types the narrow PlayCanvas host bridge with opaque named messages', () => {
    const point: PlayCanvasVector3Like = { x: 1, y: 2, z: 3 }
    const pick: CanvasPickResult = { point, objectId: 'entity-1' }
    const pickPlaneOptions: boolean[] = []
    const bridge: PlayCanvasHostBridge = {
      sendMessage: () => true,
      pickAt: (_clientX, _clientY, includePlane) => {
        pickPlaneOptions.push(includePlane)
        return pick
      },
      getParticipants: () => ({ total: 2, remote: 1 })
    }

    expect(bridge.sendMessage('product-owned-message', { opaque: point })).toBe(true)
    expect(bridge.pickAt(0, 0, false)).toEqual(pick)
    expect(pickPlaneOptions).toEqual([false])
    expect(bridge.getParticipants()).toEqual({ total: 2, remote: 1 })
  })

  it('types module and PlayCanvas script compilation inputs and outputs', () => {
    expect(compilationInput.codename).toBe('example')
    expect(scriptInput.diagnosticFileName).toBe('control.mjs')
    expect(artifact.manifest).toBe(manifest)
    expectTypeOf(artifact.checksum).toEqualTypeOf<string>()
  })
})
