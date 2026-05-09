import { filesData } from '../components/files/filesData';

export type FileNodeType = 'folder' | 'file';

export interface FileNode {
  type: FileNodeType;
  children?: Record<string, FileNode>;
}

// Ensure the root element matches our FileNode interface
export const getFileSystem = (): Record<string, FileNode> => {
  return {
    root: {
      type: 'folder',
      children: filesData.root as Record<string, FileNode>,
    },
  };
};

export const getNodeByPath = (
  path: string[],
  currentSystem: Record<string, FileNode> = getFileSystem()
): FileNode | null => {
  if (path.length === 0) {
    return { type: 'folder', children: currentSystem };
  }

  let current: FileNode | undefined = { type: 'folder', children: currentSystem };

  for (const part of path) {
    if (!current || current.type !== 'folder' || !current.children) {
      return null;
    }
    current = current.children[part];
  }

  return current || null;
};

// Breadth First Search implementation for n-ary file tree
export const searchBFS = (query: string): { path: string, node: FileNode }[] => {
  const fileSystem = getFileSystem();
  const queue: { name: string; node: FileNode; path: string }[] = [];
  const results: { path: string, node: FileNode }[] = [];
  
  // Initialize queue with root level, starting path must include /root to match routes
  queue.push({ name: 'root', node: fileSystem.root, path: '/root' });

  while (queue.length > 0) {
    const current = queue.shift()!;
    
    // Check if current node matches query
    if (current.name.toLowerCase().includes(query.toLowerCase())) {
      results.push({ path: current.path, node: current.node });
    }

    // Add children to queue
    if (current.node.type === 'folder' && current.node.children) {
      for (const [childName, childNode] of Object.entries(current.node.children)) {
        queue.push({ 
          name: childName, 
          node: childNode, 
          path: `${current.path}/${encodeURIComponent(childName)}` 
        });
      }
    }
  }

  return results;
};

// Depth First Search implementation for n-ary file tree
export const searchDFS = (query: string): { path: string, node: FileNode }[] => {
  const fileSystem = getFileSystem();
  const stack: { name: string; node: FileNode; path: string }[] = [];
  const results: { path: string, node: FileNode }[] = [];
  
  // Initialize stack with root level, starting path must include /root to match routes
  stack.push({ name: 'root', node: fileSystem.root, path: '/root' });

  while (stack.length > 0) {
    const current = stack.pop()!;
    
    // Check if current node matches query
    if (current.name.toLowerCase().includes(query.toLowerCase())) {
      results.push({ path: current.path, node: current.node });
    }

    // Add children to stack
    if (current.node.type === 'folder' && current.node.children) {
      const entries = Object.entries(current.node.children).reverse();
      for (const [childName, childNode] of entries) {
        stack.push({ 
          name: childName, 
          node: childNode, 
          path: `${current.path}/${encodeURIComponent(childName)}` 
        });
      }
    }
  }

  return results;
};

