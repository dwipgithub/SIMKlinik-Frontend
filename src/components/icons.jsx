import Icon from '@ant-design/icons'

// Ikon yang tidak tersedia di Ant Design. Ukuran dan warnanya mengikuti teks, seperti ikon lainnya.
const create = (children) => {
  const Svg = () => (
    <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  )
  return (props) => <Icon component={Svg} {...props} />
}

export const PillIcon = create(
  <>
    <rect x="1.8" y="7.4" width="20.4" height="9.2" rx="4.6" transform="rotate(-45 12 12)" />
    <path d="m8.75 8.75 6.5 6.5" />
  </>,
)

export const StethoscopeIcon = create(
  <>
    <path d="M6.5 3H4.5v6a5 5 0 0 0 10 0V3h-2" />
    <path d="M9.5 14v2.2a4.8 4.8 0 0 0 9.6 0V13" />
    <circle cx="19.1" cy="10.8" r="2.2" />
  </>,
)
