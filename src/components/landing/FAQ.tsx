import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown } from 'lucide-react'

const faqs = [
  { q: 'What systems does UtilitySync integrate with?', a: 'UtilitySync connects with major property management systems (Yardi, RealPage, AppFolio, Entrata), accounting platforms (MRI, Sage, QuickBooks), and most utility providers through API or structured data imports.' },
  { q: 'How long does implementation take?', a: 'Most portfolios are fully onboarded within 2-4 weeks. This includes system integration, business rule configuration, and team training. Our implementation team handles the heavy lifting.' },
  { q: 'Can I customize the exception rules?', a: 'Absolutely. You can define thresholds for missing bills, amount variance tolerances, sync matching criteria, and more. Our product team works with you to encode your specific business logic.' },
  { q: 'Is our data secure?', a: 'UtilitySync is SOC 2 Type II certified. All data is encrypted in transit and at rest. We support SSO, role-based access control, and maintain detailed audit logs of every system action.' },
  { q: 'What happens if an exception is detected outside business hours?', a: 'Exceptions are queued and prioritized automatically. Critical issues trigger email and Slack notifications to designated team members regardless of time.' },
  { q: 'Can we try UtilitySync before committing?', a: 'Yes — all plans include a 14-day free trial with full access. No credit card required. Our team will help you load a subset of your real data to evaluate.' },
]

export function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0)

  return (
    <section id="faq" className="py-24 px-4 bg-muted/30">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-3">FAQ</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Common Questions</h2>
        </motion.div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="bg-white rounded-xl border overflow-hidden"
            >
              <button
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
                className="w-full flex items-center justify-between p-5 text-left cursor-pointer"
              >
                <span className="font-medium text-foreground pr-4">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-muted-foreground shrink-0 transition-transform ${openIdx === i ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {openIdx === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <p className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">{faq.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
