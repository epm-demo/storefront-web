import type { FolderTree } from '../../api/requests'
import { findFolderPath } from './folderPath'

const tree: FolderTree = {
  folders: [
    { id: 'a', name: 'Groceries', children: [{ id: 'a1', name: 'Dry goods', children: [{ id: 'a1x', name: 'Pasta', children: [] }] }] },
    { id: 'b', name: 'Household', children: [] },
  ],
}

describe('findFolderPath', () => {
  it('should return the root alone when the folder is a root', () => {
    expect(findFolderPath(tree, 'b').map((folder) => folder.id)).toEqual(['b'])
  })

  it('should return every ancestor in order when the folder is nested', () => {
    expect(findFolderPath(tree, 'a1x').map((folder) => folder.name)).toEqual(['Groceries', 'Dry goods', 'Pasta'])
  })

  it('should return an empty path when the folder does not exist', () => {
    expect(findFolderPath(tree, 'missing')).toEqual([])
  })

  it('should return an empty path when the tree has no folders', () => {
    expect(findFolderPath({ folders: [] }, 'a')).toEqual([])
  })
})
