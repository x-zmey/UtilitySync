import { useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'

const testimonials = [
  {
    name: 'Jennifer Walsh',
    role: 'VP of Operations, Cornerstone Properties',
    text: 'UtilitySync cut our exception resolution time from 5 days to under 24 hours. Our team finally has visibility into every account across 200+ properties.',
    rating: 5,
  },
  {
    name: 'David Morales',
    role: 'Controller, Summit Real Estate Group',
    text: 'The sync between our property management and accounting system used to take 3 people a full week each month. Now it runs automatically and we just review the exceptions.',
    rating: 5,
  },
  {
    name: 'Karen Liu',
    role: 'Director of Asset Management, Pacific Holdings',
    text: 'We caught $47,000 in billing errors in the first quarter alone. The exception detection pays for itself many times over.',
    rating: 5,
  },
  {
    name: 'Michael Patterson',
    role: 'COO, Redwood Communities',
    text: 'The work queue system transformed how our team operates. No more sticky notes and spreadsheets — everyone knows exactly what needs attention.',
    rating: 5,
  },
  {
    name: 'Rachel Torres',
    role: 'Operations Manager, Heritage Properties',
    text: 'Onboarding new team members went from a 3-week process to 3 days. The dashboards make it easy for anyone to understand the current state of our portfolio.',
    rating: 5,
  },
]

export function Testimonials() {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: 'start', slidesToScroll: 1 },
    [Autoplay({ delay: 5000, stopOnInteraction: true })]
  )

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi])
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi])

  useEffect(() => {
    if (!emblaApi) return
  }, [emblaApi])

  return (
    <section id="testimonials" className="py-24 px-4 bg-gradient-to-b from-white to-muted/30">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-3">Testimonials</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">Trusted by Operations Teams</h2>
          <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
            See how property management companies are transforming their utility operations.
          </p>
        </motion.div>

        <div className="relative">
          <div ref={emblaRef} className="overflow-hidden">
            <div className="flex gap-6">
              {testimonials.map((t) => (
                <motion.div
                  key={t.name}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  className="flex-[0_0_100%] sm:flex-[0_0_50%] lg:flex-[0_0_33.333%] min-w-0"
                >
                  <div className="bg-white rounded-xl border p-6 h-full flex flex-col shadow-sm hover:shadow-md transition-shadow">
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: t.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-muted-foreground text-sm leading-relaxed flex-1">"{t.text}"</p>
                    <div className="mt-6 pt-4 border-t">
                      <p className="font-semibold text-foreground text-sm">{t.name}</p>
                      <p className="text-xs text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="flex justify-center gap-3 mt-8">
            <button onClick={scrollPrev} className="w-10 h-10 rounded-full border bg-white flex items-center justify-center hover:bg-muted transition-colors cursor-pointer">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button onClick={scrollNext} className="w-10 h-10 rounded-full border bg-white flex items-center justify-center hover:bg-muted transition-colors cursor-pointer">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
