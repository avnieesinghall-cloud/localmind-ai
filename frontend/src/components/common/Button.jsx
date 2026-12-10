
export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  ...props
}) {
  const styles = {
    primary:
      'bg-[#087F72] text-white shadow-sm shadow-teal-900/10 hover:bg-[#066B60] hover:shadow-md',
    secondary:
      'border border-[#E2EAE4] bg-white text-[#40534A] hover:border-[#B9DCCE] hover:bg-[#F5FAF7]',
    ghost:
      'text-[#64766D] hover:bg-[#EFF5F0] hover:text-[#087F72]',
    danger:
      'border border-red-100 bg-red-50 text-red-600 hover:bg-red-100',
    coral:
      'bg-[#F08A62] text-white shadow-sm hover:bg-[#E97950]',
  }

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant] || styles.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
