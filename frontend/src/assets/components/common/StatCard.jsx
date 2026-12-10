
import { motion } from 'motion/react'

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'violet',
}) {
  const colors = {
    violet: 'bg-violet-500/10 text-violet-400',
    blue: 'bg-blue-500/10 text-blue-400',
    green: 'bg-emerald-500/10 text-emerald-400',
    amber: 'bg-amber-500/10 text-amber-400',
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.3 }}
      className="rounded-2xl border border-white/[0.07] bg-[#11111b] p-5"
    >
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        {Icon && (
          <div className={`rounded-xl p-2.5 ${colors[color]}`}>
            <Icon size={20} />
          </div>
        )}
      </div>

      <h3 className="text-3xl font-semibold tracking-tight">{value}</h3>
      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </motion.div>
  )
}
