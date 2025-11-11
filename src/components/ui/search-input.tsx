'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, X, Filter } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  onClear?: () => void
  onFilter?: () => void
  showFilter?: boolean
  className?: string
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Buscar...',
  onClear,
  onFilter,
  showFilter = false,
  className
}: SearchInputProps) {
  const [isFocused, setIsFocused] = useState(false)

  const handleClear = () => {
    onChange('')
    onClear?.()
  }

  return (
    <div className={cn('relative', className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className={cn(
            'pl-10 pr-20',
            isFocused && 'ring-2 ring-blue-500 border-blue-500'
          )}
        />
        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
          {value && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="h-6 w-6 p-0 hover:bg-gray-100"
            >
              <X className="h-3 w-3" />
            </Button>
          )}
          {showFilter && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onFilter}
              className="h-6 w-6 p-0 hover:bg-gray-100"
            >
              <Filter className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
