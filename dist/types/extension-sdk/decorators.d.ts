import type { LifecycleEvent } from './types.js';
export type NoopMethodDecorator = (...args: unknown[]) => void;
export declare const AtServer: () => NoopMethodDecorator;
export declare const AtClient: () => NoopMethodDecorator;
export declare const AtServerAndClient: () => NoopMethodDecorator;
export declare const OnEvent: (_eventName: LifecycleEvent) => NoopMethodDecorator;
