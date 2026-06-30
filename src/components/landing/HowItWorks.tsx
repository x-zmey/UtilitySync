import { motion } from 'framer-motion'
import { Database, Cog, Eye, CheckSquare } from 'lucide-react'

const steps = [
  { icon: Database, num: '01', title: 'Connect Your Systems', desc: 'Integrate your property management, accounting, and utility provider systems through secure API connections.' },
  { icon: Cog, num: '02', title: 'Sync & Apply Rules', desc: 'UtilitySync continuously synchronizes data across systems and applies your business rules to detect exceptions.' },
  { icon: Eye, num: '03', title: 'Review Exceptions', desc: 'Your team receives prioritized work queues with all the context needed to resolve issues quickly.' },
  { icon: CheckSquare, num: '04', title: 'Resolve & Track', desc: 'Assign, annotate, and resolve exceptions. Every action is logged for compliance and performance tracking.' },
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 px-4 bg-gradient-to-b from-muted/50 to-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-3">Process</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">How UtilitySync Works</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            From data ingestion to resolution tracking, every step is automated and auditable.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="relative text-center"
            >
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 left-[60%] w-[80%] h-px bg-gradient-to-r from-primary/30 to-transparent" />
              )}
              <div className="w-24 h-24 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6 relative">
                <step.icon className="w-10 h-10 text-primary" />
                <span className="absolute -top-2 -right-2 w-8 h-8 bg-primary text-white rounded-lg flex items-center justify-center text-xs font-bold">
                  {step.num}
                </span>
              </div>
              <h3 className="font-semibold text-foreground mb-2 text-lg">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
