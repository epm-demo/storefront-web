import type { FolderNode, FolderTree } from '../../api/requests'

function searchBranch(nodes: FolderNode[], id: string): FolderNode[] {
  for (const node of nodes) {
    if (node.id === id) return [node]
    const below = searchBranch(node.children, id)
    if (below.length > 0) return [node, ...below]
  }
  return []
}

export function findFolderPath(tree: FolderTree, id: string): FolderNode[] {
  return searchBranch(tree.folders, id)
}
