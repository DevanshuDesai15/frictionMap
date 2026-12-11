// Invalidate snapshots started before a newer request or a successful local write.
export function createSnapshotGate() {
 let revision = 0;
 return { begin: () => ++revision, invalidate: () => { revision++; }, isCurrent: (request: number) => request === revision };
}
