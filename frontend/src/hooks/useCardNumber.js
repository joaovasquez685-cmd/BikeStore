import { useState, useCallback } from "react"

/**
 * Hook para formatear automáticamente el número de tarjeta con espacios cada 4 dígitos.
 * API: { value, onChange, formatted }
 * 
 * @param {string} initialValue - Valor inicial del input
 * @returns {object} { value, onChange, formatted, isValid }
 */
export function useCardNumber(initialValue = "") {
  const [value, setValue] = useState(initialValue)

  // Formatea el número de tarjeta con espacios cada 4 dígitos
  const formatCardNumber = useCallback((input) => {
    // Solo mantener dígitos
    const digits = input.replace(/\D/g, "")
    // Formatear con espacios cada 4 dígitos
    const groups = digits.match(/.{1,4}/g)
    return groups ? groups.join(" ") : ""
  }, [])

  // Handler onChange para el input
  const handleChange = useCallback((e) => {
    const rawValue = e.target.value
    const formatted = formatCardNumber(rawValue)
    setValue(formatted)
  }, [formatCardNumber])

  // Validación: 16 dígitos (con o sin espacios)
  const isValid = value.replace(/\s/g, "").length === 16

  // Valor formateado (con espacios)
  const formatted = value

  return { value, onChange: handleChange, formatted, isValid }
}

export default useCardNumber
