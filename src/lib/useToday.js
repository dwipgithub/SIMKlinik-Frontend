import dayjs from 'dayjs'
import { useEffect, useState } from 'react'

const CHECK_MS = 60_000

// Tanggal hari ini (YYYY-MM-DD), yang ikut berganti jika halaman dibiarkan terbuka melewati tengah malam.
export function useToday() {
  const [today, setToday] = useState(() => dayjs().format('YYYY-MM-DD'))
  useEffect(() => {
    const timer = setInterval(() => setToday(dayjs().format('YYYY-MM-DD')), CHECK_MS)
    return () => clearInterval(timer)
  }, [])
  return today
}
