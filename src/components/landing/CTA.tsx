import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function CTA() {
  return (
    <section className="py-24 px-4 bg-primary relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.1),transparent)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(255,255,255,0.08),transparent)]" />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-100px' }}
        transition={{ duration: 0.6 }}
        className="max-w-3xl mx-auto text-center relative z-10"
      >
        <h2 className="text-3xl sm:text-4xl font-bold text-white">
          Ready to Automate Your Utility Operations?
        </h2>
        <p className="mt-4 text-lg text-white/80 max-w-xl mx-auto">
          Join hundreds of property management companies who have eliminated manual utility account management. Start your free trial today.
        </p>
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/login">
            <Button size="lg" className="bg-white text-primary hover:bg-white/90 gap-2 text-base px-8">
              Start Free Trial <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <a href="#pricing">
            <Button size="lg" variant="outline" className="border-white/30 text-white hover:bg-white/10 text-base px-8">
              View Pricing
            </Button>
          </a>
        </div>
      </motion.div>
    </section>
  )
}
