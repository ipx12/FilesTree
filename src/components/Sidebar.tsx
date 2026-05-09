import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Folder, FolderOpen, File, ChevronRight, ChevronDown, Monitor, Search } from 'lucide-react';
import { getFileSystem, searchDFS, type FileNode } from '../utils/fileSystem';

const TreeItem: React.FC<{ name: string; node: FileNode; path: string; depth?: number }> = ({ name, node, path, depth = 0 }) => {
  // Only expand root level (depth === 0) by default; nested folders start collapsed
  const [isOpen, setIsOpen] = useState(depth === 0);
  const isFolder = node.type === 'folder';

  const toggleOpen = (e: React.MouseEvent) => {
    e.preventDefault();
    // Stop click from bubbling up to NavLink so toggle doesn't trigger navigation
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  return (
    <div className="flex flex-col relative">
      <NavLink
        to={path}
        className={({ isActive }) =>
          // Highlight the active route; apply hover styles otherwise
          `flex items-center gap-1.5 py-1.5 px-2 rounded-lg transition-all duration-200 group text-sm font-medium
          ${isActive ? 'bg-accent/80 text-accent-foreground shadow-sm' : 'text-muted-foreground hover:bg-muted/80 hover:text-foreground'}`
        }
        // Indent each level by 12px so nesting depth is visually clear
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        <div className="flex items-center justify-center w-5">
          {/* Folders get a chevron toggle button; files get an empty spacer to keep alignment */}
          {isFolder ? (
            <button onClick={toggleOpen} className="p-0.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 transition-colors z-10 flex items-center justify-center">
              {/* Show ChevronDown when open, ChevronRight when collapsed */}
              {isOpen ? <ChevronDown size={14} className="opacity-70" /> : <ChevronRight size={14} className="opacity-70" />}
            </button>
          ) : (
            // File leaf node — no toggle, just an empty spacer
            <span className="w-1" />
          )}
        </div>

        <div className="flex items-center justify-center relative">
          {/* Switch icon based on node type and open/closed state */}
          {isFolder ? (
            // Open folder uses FolderOpen icon; closed folder uses Folder icon
            isOpen ? <FolderOpen size={16} className="text-blue-500 drop-shadow-sm" /> : <Folder size={16} className="text-blue-500 drop-shadow-sm" />
          ) : (
            // Regular file icon for leaf nodes
            <File size={16} className="text-slate-400" />
          )}
        </div>
        <span className="truncate ml-0.5 group-hover:translate-x-0.5 transition-transform duration-200">{name}</span>
      </NavLink>

      {/* Recursively render children only when the node is a folder, is open, and has children */}
      {isFolder && isOpen && node.children && (
        <div className="flex flex-col relative mt-1">
          {Object.entries(node.children).map(([childName, childNode]) => (
            <TreeItem
              key={childName}
              name={childName}
              node={childNode}
              path={`${path}/${encodeURIComponent(childName)}`}
              // Increment depth so the next level gets more indentation
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
}

const Sidebar: React.FC = () => {
  const fileSystem = useMemo(() => getFileSystem(), []);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearchQuery = useDebounce(searchQuery, 300);
  const navigate = useNavigate();

  // Run DFS search only when user has typed something; otherwise keep results empty
  const searchResults = useMemo(() => {
    return debouncedSearchQuery ? searchDFS(debouncedSearchQuery) : [];
  }, [debouncedSearchQuery]);

  return (
    <aside className="w-72 h-full flex flex-col bg-background border-r border-border/10 pt-6 pb-4">
      {/* Sidebar header with logo and title */}
      <div className="px-6 mb-6 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
           <Monitor className="text-white" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-tight text-foreground/90">File Explorer</h2>
          <p className="text-xs text-muted-foreground font-medium">React Visualization</p>
        </div>
      </div>

      {/* Search input — triggers DFS traversal on every keystroke */}
      <div className="px-4 mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
          <input
            type="text"
            placeholder="Search file or folder"
            className="w-full bg-muted/50 border border-border/50 text-sm rounded-lg pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 custom-scrollbar">
        {/* If the user has typed a query, show DFS search results instead of the full tree */}
        {searchQuery ? (
          <div className="flex flex-col gap-1">
            <h3 className="text-xs font-semibold text-muted-foreground mb-2 px-2 uppercase tracking-wider">Search Results</h3>
            {/* Show empty state when DFS finds no matches */}
            {searchResults.length === 0 ? (
              <p className="text-sm text-muted-foreground px-2">No files found.</p>
            ) : (
              // Render each DFS match as a clickable result card
              searchResults.map((result) => (
                <button
                  key={result.path}
                  // Navigate to the matched node's route on click
                  onClick={() => navigate(result.path)}
                  className="flex flex-col text-left px-2 py-2 rounded-lg hover:bg-muted/80 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    {/* Show folder or file icon depending on the matched node type */}
                    {result.node.type === 'folder' ? <Folder size={14} className="text-blue-500" /> : <File size={14} className="text-slate-400" />}
                    <span className="text-sm font-medium">{result.path.split('/').pop()}</span>
                  </div>
                  {/* Show the full path below the name for context */}
                  <span className="text-xs text-muted-foreground truncate pl-6">{result.path}</span>
                </button>
              ))
            )}
          </div>
        ) : (
          // No search query — render the normal recursive file tree starting from root
          Object.entries(fileSystem).map(([name, node]) => (
            <TreeItem key={name} name={name} node={node} path={`/${name}`} />
          ))
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
