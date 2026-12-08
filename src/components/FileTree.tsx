import {
  ChevronDown,
  ChevronRight,
  FileCode,
  FileImage,
  FileText,
  Folder,
  FolderOpen,
  Package,
} from 'lucide-react'

export type FsNode = {
  name: string
  type: 'dir' | 'file'
  children?: FsNode[]
}

type FileTreeProps = {
  nodes: FsNode[]
  parentPath: string
  depth: number
  expanded: Set<string>
  currentPath: string
  targetPath: string | null
  onToggle: (path: string) => void
}

export function childPath(parentPath: string, name: string): string {
  if (name === '/') return '/'
  return parentPath === '/' ? `/${name}` : `${parentPath}/${name}`
}

function fileIcon(name: string) {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  if (['png', 'jpg', 'jpeg', 'gif', 'svg'].includes(ext)) {
    return <FileImage size={15} className="shrink-0 text-emerald-600" aria-hidden="true" />
  }
  if (['html', 'css', 'js', 'ts', 'json'].includes(ext)) {
    return <FileCode size={15} className="shrink-0 text-sky-600" aria-hidden="true" />
  }
  if (['zip', 'tar', 'gz', 'rar'].includes(ext)) {
    return <Package size={15} className="shrink-0 text-violet-600" aria-hidden="true" />
  }
  return <FileText size={15} className="shrink-0 text-slate-500" aria-hidden="true" />
}

export function FileTree({
  nodes,
  parentPath,
  depth,
  expanded,
  currentPath,
  targetPath,
  onToggle,
}: FileTreeProps) {
  return (
    <ul className="space-y-0.5" role={depth === 0 ? 'tree' : 'group'}>
      {nodes.map((node) => {
        const path = childPath(parentPath, node.name)
        const isDir = node.type === 'dir'
        const isOpen = isDir && expanded.has(path)
        const isCurrent = path.toLowerCase() === currentPath.toLowerCase()
        const isTarget = targetPath !== null && path.toLowerCase() === targetPath.toLowerCase()

        return (
          <li key={path} role="treeitem" aria-expanded={isDir ? isOpen : undefined}>
            <button
              type="button"
              onClick={() => onToggle(path)}
              aria-label={
                isDir
                  ? `${isOpen ? 'Recolher' : 'Expandir'} pasta ${node.name}${isCurrent ? ' (posição atual)' : ''}`
                  : `Selecionar arquivo ${node.name}`
              }
              className={`flex min-h-[40px] w-full items-center gap-1.5 rounded-lg py-1.5 pr-2 text-left text-[13px] font-bold transition ${
                isCurrent
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-slate-700 hover:bg-brand-50'
              } ${isTarget ? 'ring-2 ring-amber-400 ring-offset-1' : ''}`}
              style={{ paddingLeft: `${8 + depth * 14}px` }}
            >
              {isDir ? (
                isOpen ? (
                  <ChevronDown size={14} className="shrink-0 opacity-70" aria-hidden="true" />
                ) : (
                  <ChevronRight size={14} className="shrink-0 opacity-70" aria-hidden="true" />
                )
              ) : (
                <span className="w-[14px] shrink-0" aria-hidden="true" />
              )}

              {isDir ? (
                isOpen ? (
                  <FolderOpen
                    size={16}
                    className={`shrink-0 ${isCurrent ? 'text-amber-200' : 'text-amber-500'}`}
                    aria-hidden="true"
                  />
                ) : (
                  <Folder
                    size={16}
                    className={`shrink-0 ${isCurrent ? 'text-amber-200' : 'text-amber-500'}`}
                    aria-hidden="true"
                  />
                )
              ) : (
                fileIcon(node.name)
              )}

              <span className="truncate">{node.name === '/' ? '/' : node.name}</span>
              {isTarget ? (
                <span className="ml-auto shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-black uppercase text-amber-800">
                  alvo
                </span>
              ) : null}
            </button>

            {isDir && isOpen && node.children ? (
              <FileTree
                nodes={node.children}
                parentPath={path}
                depth={depth + 1}
                expanded={expanded}
                currentPath={currentPath}
                targetPath={targetPath}
                onToggle={onToggle}
              />
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
