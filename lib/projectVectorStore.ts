import { MemoryVectorStore } from "langchain/vectorstores/memory";

const stores: Record<
  string,
  MemoryVectorStore
> = {};

export function saveProjectStore(
  projectId: string,
  store: MemoryVectorStore
) {
  stores[projectId] = store;
}

export function getProjectStore(
  projectId: string
) {
  return stores[projectId];
}