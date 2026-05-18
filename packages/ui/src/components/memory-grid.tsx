import * as React from 'react'
import { cn } from '../lib/utils'

interface MemoryGridProps extends React.HTMLAttributes<HTMLDivElement> {
  columns?: 1 | 2 | 3 | 4
}

const columnsMap: Record<number, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

function MemoryGrid({ className, columns = 3, children, ...props }: MemoryGridProps) {
  return (
    <div className={cn('grid gap-4', columnsMap[columns] ?? columnsMap[3], className)} {...props}>
      {children}
    </div>
  )
}

interface MemoryGridItemProps extends React.HTMLAttributes<HTMLDivElement> {
  featured?: boolean
}

function MemoryGridItem({ className, featured = false, children, ...props }: MemoryGridItemProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-lg',
        featured && 'sm:col-span-2 sm:row-span-2',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export { MemoryGrid, MemoryGridItem }
