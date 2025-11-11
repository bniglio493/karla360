'use client'

import { useState, useEffect } from 'react'
import { Input } from './input'
import { Label } from './label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './select'
import { DollarSign, Euro, PoundSterling, Circle } from 'lucide-react'

interface CurrencyInputProps {
  label: string
  value: number
  onChange: (value: number) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

const CURRENCIES = [
  { code: 'BRL', symbol: 'R$', name: 'Real Brasileiro', icon: DollarSign, locale: 'pt-BR' },
  { code: 'USD', symbol: '$', name: 'Dólar Americano', icon: DollarSign, locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro', icon: Euro, locale: 'de-DE' },
  { code: 'GBP', symbol: '£', name: 'Libra Esterlina', icon: PoundSterling, locale: 'en-GB' },
  { code: 'JPY', symbol: '¥', name: 'Iene Japonês', icon: Circle, locale: 'ja-JP' }
]

export function CurrencyInput({ 
  label, 
  value, 
  onChange, 
  placeholder = "0,00", 
  className = "",
  disabled = false 
}: CurrencyInputProps) {
  const [selectedCurrency, setSelectedCurrency] = useState(CURRENCIES[0])
  const [displayValue, setDisplayValue] = useState('')

  // Formatar valor para exibição
  const formatCurrency = (amount: number, currency = selectedCurrency) => {
    if (amount === 0) return ''
    
    return new Intl.NumberFormat(currency.locale, {
      style: 'currency',
      currency: currency.code,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  // Converter string formatada para número
  const parseCurrency = (formattedValue: string, currency = selectedCurrency) => {
    if (!formattedValue) return 0
    
    // Remover símbolos e espaços
    const cleanValue = formattedValue
      .replace(/[^\d,-]/g, '')
      .replace(',', '.')
    
    return parseFloat(cleanValue) || 0
  }

  // Atualizar display quando valor ou moeda mudam
  useEffect(() => {
    setDisplayValue(formatCurrency(value))
  }, [value, selectedCurrency])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    const numericValue = parseCurrency(inputValue)
    
    setDisplayValue(inputValue)
    onChange(numericValue)
  }

  const handleCurrencyChange = (currencyCode: string) => {
    const currency = CURRENCIES.find(c => c.code === currencyCode) || CURRENCIES[0]
    setSelectedCurrency(currency)
    
    // Reformatar valor com nova moeda
    const formattedValue = formatCurrency(value, currency)
    setDisplayValue(formattedValue)
  }

  const handleBlur = () => {
    // Formatar corretamente ao sair do campo
    const formattedValue = formatCurrency(value)
    setDisplayValue(formattedValue)
  }

  const IconComponent = selectedCurrency.icon

  return (
    <div className={`space-y-2 ${className}`}>
      <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {label}
      </Label>
      <div className="flex gap-2">
        <div className="flex-1">
          <div className="relative">
            <IconComponent className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              value={displayValue}
              onChange={handleInputChange}
              onBlur={handleBlur}
              placeholder={placeholder}
              disabled={disabled}
              className="pl-10"
            />
          </div>
        </div>
        <Select value={selectedCurrency.code} onValueChange={handleCurrencyChange}>
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {CURRENCIES.map((currency) => {
              const Icon = currency.icon
              return (
                <SelectItem key={currency.code} value={currency.code}>
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    <span>{currency.code}</span>
                  </div>
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
