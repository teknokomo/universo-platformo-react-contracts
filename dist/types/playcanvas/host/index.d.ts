/** Neutral three-dimensional value exchanged across the PlayCanvas host boundary. */
export interface PlayCanvasVector3Like {
    x: number;
    y: number;
    z: number;
}
/** Result returned by the host canvas picker. */
export interface CanvasPickResult {
    point: PlayCanvasVector3Like;
    objectId?: string;
}
/** Intent shape accepted by the published-script host bridge. */
export type PlayCanvasHostIntent = {
    type: 'move_to_point';
    target: PlayCanvasVector3Like;
} | {
    type: 'move_to_object';
    objectId: string;
} | {
    type: 'stop';
};
/** Read-only participant summary exposed to published scripts. */
export interface PlayCanvasParticipantSummary {
    total: number;
    remote: number;
}
/**
 * Narrow bridge exposed by the runtime widget to a published PlayCanvas
 * script. The room, sequence allocation and DOM input remain widget-owned.
 */
export interface PlayCanvasHostBridge {
    sendIntent(intent: PlayCanvasHostIntent): boolean;
    pickAt(clientX: number, clientY: number, includeFlightPlane: boolean): CanvasPickResult | null;
    getParticipants(): PlayCanvasParticipantSummary;
}
