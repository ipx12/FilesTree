import React, { useMemo } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { Folder, FolderOpen, ChevronRight, HardDrive, FileText, FileImage, FileCode, FileType2 } from 'lucide-react';
import { getNodeByPath } from '../utils/fileSystem';

const FolderView: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const pathParts = useMemo(() => {
    try {
      return decodeURIComponent(location.pathname).split('/').filter(Boolean);
    } catch (e) {
      return [];
    }
  }, [location.pathname]);

  const currentNode = useMemo(() => {
    return getNodeByPath(pathParts);
  }, [pathParts]);

  if (!currentNode) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
        <div className="w-24 h-24 mb-6 rounded-full bg-destructive/10 flex items-center justify-center">
          <Folder size={40} className="text-destructive/50" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Folder Not Found</h2>
        <p className="text-muted-foreground mb-6">The path /{pathParts.join('/')} does not exist in the file system.</p>
        <button 
          onClick={() => navigate('/root')}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-full font-medium hover:opacity-90 transition-opacity shadow-lg"
        >
          Go to Root
        </button>
      </div>
    );
  }

  const isFolder = currentNode.type === 'folder';

  const handleItemClick = (name: string) => {
    const currentPath = `/${pathParts.join('/')}`;
    const nextPath = `${currentPath === '/' ? '' : currentPath}/${encodeURIComponent(name)}`;
    navigate(nextPath);
  };

  // Simple logic to pick random colored icons based on name
  const getFileIcon = (name: string) => {
    const ext = name.includes('.') ? name.split('.').pop()?.toLowerCase() : '';
    if (ext === 'ts' || ext === 'tsx' || ext === 'js' || ext === 'jsx') return <FileCode size={48} className="text-yellow-500 drop-shadow-md" />;
    if (ext === 'css') return <FileType2 size={48} className="text-blue-400 drop-shadow-md" />;
    if (ext === 'png' || ext === 'svg' || ext === 'jpg') return <FileImage size={48} className="text-green-500 drop-shadow-md" />;
    return <FileText size={48} className="text-slate-400 drop-shadow-md" />;
  };

  return (
    <div className="flex flex-col h-full bg-transparent">
      {/* Top Navigation Bar / Breadcrumbs */}
      <header className="h-16 border-b border-border/40 flex items-center px-6 gap-2 bg-card/50 backdrop-blur-md sticky top-0 z-20">
        <Link to="/" className="p-2 hover:bg-muted rounded-md transition-colors text-muted-foreground hover:text-foreground">
          <HardDrive size={18} />
        </Link>
        <ChevronRight size={16} className="text-muted-foreground/50" />
        
        <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar whitespace-nowrap">
          {pathParts.map((part, index) => {
            const isLast = index === pathParts.length - 1;
            const pathUrl = `/${pathParts.slice(0, index + 1).join('/')}`;
            return (
              <React.Fragment key={pathUrl}>
                <Link
                  to={pathUrl}
                  className={`px-2 py-1 rounded-md text-sm font-medium transition-colors ${
                    isLast 
                      ? 'bg-accent/50 text-foreground' 
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {part}
                </Link>
                {!isLast && <ChevronRight size={16} className="text-muted-foreground/50 mx-1" />}
              </React.Fragment>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        {isFolder ? (
          <div>
            <h1 className="text-3xl font-bold tracking-tight mb-8 flex items-center gap-3">
              <FolderOpen size={32} className="text-blue-500" />
              {pathParts[pathParts.length - 1] || 'Root'}
            </h1>
            
            {(!currentNode.children || Object.keys(currentNode.children).length === 0) ? (
              <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
                 <Folder size={48} className="opacity-20 mb-4" />
                 <p>This folder is empty</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-6">
                {Object.entries(currentNode.children).map(([name, node]) => (
                  <button
                    key={name}
                    onDoubleClick={() => handleItemClick(name)}
                    onClick={() => handleItemClick(name)}
                    className="flex flex-col items-center gap-3 p-4 rounded-xl hover:bg-accent/40 active:bg-accent/60 transition-all border border-transparent hover:border-border/50 group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <div className="w-16 h-16 flex items-center justify-center transform group-hover:scale-110 transition-transform duration-300">
                      {node.type === 'folder' ? (
                        <Folder size={64} className="text-blue-500/90 drop-shadow-md" fill="currentColor" fillOpacity={0.2} />
                      ) : (
                        getFileIcon(name)
                      )}
                    </div>
                    <span className="text-sm font-medium text-center line-clamp-2 w-full leading-tight text-foreground/80 group-hover:text-foreground">
                      {name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center py-20">
            <div className="w-32 h-32 mb-8 flex items-center justify-center animate-bounce-subtle">
               {getFileIcon(pathParts[pathParts.length - 1] || '')}
            </div>
            <h1 className="text-3xl font-bold mb-4">{pathParts[pathParts.length - 1]}</h1>
            <div className="px-6 py-4 rounded-2xl bg-muted/50 border border-border/50 backdrop-blur-sm max-w-md w-full text-center">
              <p className="text-muted-foreground mb-4 font-medium text-sm">File Details</p>
              <div className="flex justify-between items-center py-2 border-b border-border/30">
                 <span className="text-muted-foreground">Type</span>
                 <span className="font-mono text-sm bg-background px-2 py-1 rounded">file</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-border/30">
                 <span className="text-muted-foreground">Path</span>
                 <span className="font-mono text-xs text-right truncate ml-4" title={`/${pathParts.join('/')}`}>/{pathParts.join('/')}</span>
              </div>
              <div className="mt-6">
                <button className="px-8 py-2.5 bg-primary text-primary-foreground rounded-xl font-medium shadow-md hover:shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 w-full">
                  <FileText size={18} />
                  Open File
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FolderView;
