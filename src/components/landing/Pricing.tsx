import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

const plans = [
  {
    name: 'Starter',
    price: '$499',
    period: '/month',
    desc: 'For smaller portfolios getting started with automation.',
    features: ['Up to 50 properties', 'Core sync engine', 'Exception detection', 'Basic dashboards', 'Email support', '5 team members'],
    cta: 'Start Free Trial',
    highlighted: false,
  },
  {
    name: 'Professional',
    price: '$1,299',
    period: '/month',
    desc: 'For growing portfolios needing full automation.',
    features: ['Up to 250 properties', 'Advanced sync rules', 'Work queue management', 'Custom dashboards', 'Priority support', 'Unlimited team members', 'API access', 'Audit trail'],
    cta: 'Start Free Trial',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    desc: 'For large operators with complex requirements.',
    features: ['Unlimited properties', 'Custom integrations', 'Dedicated success manager', 'SLA guarantees', 'SSO & RBAC', 'Custom reporting', 'On-premise option', 'White-label available'],
    cta: 'Contact Sales',
    highlighted: false,
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="py-24 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-3">Pricing</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Simple, Transparent Pricing</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose the plan that fits your portfolio size. All plans include a 14-day free trial.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className={`rounded-2xl border p-8 flex flex-col ${plan.highlighted ? 'border-primary shadow-xl relative bg-gradient-to-b from-primary/5 to-white scale-105' : 'bg-white'}`}
            >
              {plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-4 py-1 rounded-full">
                  Most Popular
                </div>
              )}
              <h3 className="font-bold text-xl text-foreground">{plan.name}</h3>
              <div className="mt-4">
                <span className="text-4xl font-bold text-foreground">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">{plan.desc}</p>
              <ul className="mt-8 space-y-3 flex-1">
                {plan.features.map(feat => (
                  <li key={feat} className="flex items-center gap-3 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <Link to="/login" className="mt-8 block">
                <Button className="w-full" variant={plan.highlighted ? 'default' : 'outline'} size="lg">
                  {plan.cta}
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
