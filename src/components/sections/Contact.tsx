import { lazy, useState, type FormEvent } from 'react'
import { site } from '../../data/site'
import { Lines, Reveal } from '../ui/Reveal'
import { ArrowButton } from '../ui/ArrowButton'
import { Annotation, Eyebrow, GridLines } from '../ui/GridLines'
import { LazyScene } from '../three/LazyScene'

const HandScene = lazy(() => import('../three/HandScene'))

type Status = { kind: 'idle' | 'sending' | 'sent' | 'mail' | 'error'; message?: string }

const field =
  'peer w-full border-0 border-b-2 border-ink/30 bg-transparent pb-2 pt-6 text-[15px] font-medium text-ink outline-none transition-colors placeholder:text-transparent focus:border-ink'
const fieldLabel =
  'label pointer-events-none absolute left-0 top-0 text-ink/70 transition-colors peer-focus:text-ink'

function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.reportValidity()) return
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>
    if (data.company) return // honeypot

    // EmailJS settings. With them set, the message is emailed to the site owner and a confirmation
    // email goes back to the sender. Without them, fall back to the visitor's mail client.
    const env = import.meta.env
    const service = env.VITE_EMAILJS_SERVICE_ID
    const key = env.VITE_EMAILJS_PUBLIC_KEY
    const template = env.VITE_EMAILJS_TEMPLATE_ID
    if (!service || !key || !template) {
      const body = `${data.message}\n\n— ${data.name} (${data.email})`
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`
      setStatus({ kind: 'mail', message: 'Opening your mail app to send this message.' })
      return
    }

    /** Sends one EmailJS template; the fields below are available in the template as {{name}} etc. */
    const send = async (templateId: string) => {
      const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service_id: service,
          template_id: templateId,
          user_id: key,
          template_params: { name: data.name, email: data.email, subject: data.subject, message: data.message },
        }),
      })
      if (!res.ok) throw new Error(String(res.status))
    }

    setStatus({ kind: 'sending' })
    try {
      await send(template) // the message itself, to the site owner
    } catch {
      setStatus({ kind: 'error', message: 'Could not send. Please try again, or use the Email me button above.' })
      return
    }
    // confirmation back to the sender; the message has already arrived, so a failure here is not an error
    const reply = env.VITE_EMAILJS_REPLY_TEMPLATE_ID
    const confirmed = reply ? await send(reply).then(() => true, () => false) : false
    form.reset()
    setStatus({
      kind: 'sent',
      message: confirmed ? 'Message sent. A confirmation is on its way to your inbox.' : 'Message sent. I will get back to you soon.',
    })
  }

  return (
    <form onSubmit={onSubmit} className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2" noValidate={false}>
      <label className="relative block">
        <input name="name" required autoComplete="name" placeholder="Name" className={field} />
        <span className={fieldLabel}>01 / Name</span>
      </label>
      <label className="relative block">
        <input name="email" type="email" required autoComplete="email" placeholder="Email" className={field} />
        <span className={fieldLabel}>02 / Email</span>
      </label>
      <label className="relative block sm:col-span-2">
        <input name="subject" required placeholder="Subject" className={field} />
        <span className={fieldLabel}>03 / Subject</span>
      </label>
      <label className="relative block sm:col-span-2">
        <textarea name="message" required rows={4} placeholder="Message" className={`${field} resize-none`} />
        <span className={fieldLabel}>04 / Message</span>
      </label>
      <input name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <ArrowButton type="submit" variant="ink" disabled={status.kind === 'sending'} className="hover:!bg-paper hover:!text-ink">
          {status.kind === 'sending' ? 'Transmitting' : 'Transmit message'}
        </ArrowButton>
        <p className="label text-ink" role="status" aria-live="polite">
          {status.message}
        </p>
      </div>
    </form>
  )
}

export function Contact() {
  return (
    <section id="contact" data-section className="relative overflow-hidden bg-paper">
      <GridLines circles="b" rows={[26]} />

      <Reveal className="relative px-5 pt-28 md:px-10 lg:pt-36">
        <Eyebrow code="06">Establish connection</Eyebrow>
        <Lines
          lines={['Build something', 'extraordinary?']}
          className="relative z-10 mt-6 text-[clamp(1.8rem,6.1vw,6.4rem)]"
        />

        <div className="mt-10 grid lg:mt-4 lg:grid-cols-12">
          {/* mechanical hand */}
          <div className="relative h-[360px] lg:col-span-5 lg:h-auto lg:min-h-[640px]">
            <div className="absolute left-[8%] top-[12%] aspect-square w-[70%] rounded-full border border-ink/10" />
            <LazyScene className="!absolute inset-0 lg:-right-24">
              <HandScene className="absolute inset-0" />
            </LazyScene>
            <Annotation top="LINK-06" bottom="OPEN" className="absolute bottom-10 left-0 hidden lg:block" />
            <p className="label pointer-events-none absolute left-0 top-2 text-ink/50" data-fade>
              Drag to rotate
              <br />
              [Click to open]
            </p>
          </div>

          {/* orange panel */}
          <div className="relative lg:col-span-7" data-block>
            <div className="h-full bg-accent px-6 py-10 text-ink chamfer [--c:48px] md:px-12 md:py-14 lg:[--c:96px] lg:pl-20">
              <p className="display text-[clamp(1.5rem,3.2vw,3rem)]">
                Have an ambitious idea?
                <br />
                <span className="text-paper">Let's make it real.</span>
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ArrowButton href={`mailto:${site.email}`} variant="ink" className="hover:!bg-paper hover:!text-ink">
                  Email me
                </ArrowButton>
                <ArrowButton href={site.links.linkedin} variant="paper">
                  LinkedIn
                </ArrowButton>
                <ArrowButton href={site.links.github} variant="paper">
                  GitHub
                </ArrowButton>
              </div>
              <ContactForm />
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
