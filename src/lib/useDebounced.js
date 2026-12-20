import { useEffect, useState } from 'react'

const DELAY_MS = 300

// Mengembalikan nilai terakhir setelah pengguna berhenti mengetik sejenak.
export function useDebounced(value) {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), DELAY_MS)
    return () => clearTimeout(timer)
  }, [value])
  return settled
}
