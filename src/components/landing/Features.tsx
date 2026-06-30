import { motion } from 'framer-motion'
import { RefreshCw, AlertTriangle, ClipboardList, CreditCard, BarChart3, Shield, FileText, Users } from 'lucide-react'

const features = [
  { icon: RefreshCw, title: 'Cross-System Sync', desc: 'Automatically synchronize utility account data between your operational and accounting systems in real time.' },
  { icon: AlertTriangle, title: 'Exception Detection', desc: 'Business rules identify missing bills, sync mismatches, occupancy changes, and billing anomalies automatically.' },
  { icon: ClipboardList, title: 'Work Queue Management', desc: 'Prioritized, assignable work queues so your team always knows what to tackle next.' },
  { icon: CreditCard, title: 'Autopay & E-Bill Tracking', desc: 'Monitor autopay enrollment and electronic billing setup across every account in your portfolio.' },
  { icon: BarChart3, title: 'Operational Dashboards', desc: 'Real-time dashboards with KPIs, trends, and drill-down views for every property and region.' },
  { icon: Shield, title: 'Audit Trail & Compliance', desc: 'Every action logged and timestamped. Notes, status changes, and assignments fully traceable.' },
  { icon: FileText, title: 'Bill Reconciliation', desc: 'Match incoming bills against expected amounts and periods. Flag discrepancies for human review.' },
  { icon: Users, title: 'Team Collaboration', desc: 'Assign exceptions, leave notes, track progress. Everyone sees the same source of truth.' },
]

export function Features() {
  return (
    <section id="features" className="py-24 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-3">Capabilities</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Everything Your Operations Team Needs</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Replace spreadsheets and manual processes with automated workflows that keep your utility data accurate and actionable.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, i) => (
            <motion.div
              key={feat.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="group p-6 rounded-xl border bg-card hover:shadow-lg hover:border-primary/30 transition-all"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <feat.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{feat.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
