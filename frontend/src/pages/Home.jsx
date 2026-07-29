import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import Marquee from "react-fast-marquee";
import { toast } from "sonner";
import {
  ArrowUpRight, Activity, HeartPulse, Brain, Baby, Bone, Waves,
  Quote, ChevronRight,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SpineDivider } from "@/components/SpineDivider";
import { Reveal, MaskLine, Overline } from "@/components/Reveal";
import { api, IMG } from "@/lib/api";

const iconMap = {
  spine: Waves, activity: Activity, "heart-pulse": HeartPulse,
  brain: Brain, baby: Baby, bone: Bone,
};

const painAreas = ["Neck Pain", "Low Back Pain", "Shoulder Pain", "Knee Pain", "Ankle Pain", "Elbow Pain"];

const manifesto = [
  { n: "01", t: "Assess", d: "A thorough, evidence-based evaluation of your movement, posture and pain — no guesswork, only clarity." },
  { n: "02", t: "Restore", d: "Hands-on manual therapy and targeted techniques to relieve pain and unlock restricted movement." },
  { n: "03", t: "Rebuild", d: "Progressive, personalised exercise programs that rebuild strength, stability and confidence." },
  { n: "04", t: "Sustain", d: "Education and self-care strategies so results last long after you leave the clinic." },
];

const defaultTestimonials = [
  { name: "Aarav S.", text: "After months of chronic back pain, Dr. Ninoshka gave me a plan that actually worked. I'm finally pain-free.", role: "Low Back Pain" },
  { name: "Meghna R.", text: "Post-surgery recovery felt daunting until Motion Axis. The care and precision here is on another level.", role: "Post-Surgery Rehab" },
  { name: "Kabir D.", text: "My shoulder mobility is completely back. Genuinely the most attentive physiotherapy I've experienced.", role: "Shoulder Injury" },
];

const HeroSection = ({ navigate }) => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 160]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);

  return (
    <section id="top" className="relative min-h-screen flex items-center overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0 z-0">
        <img src={IMG.hero} alt="Physiotherapy treatment" className="w-full h-[120%] object-cover" />
        <div className="absolute inset-0 bg-navy/75" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/85 to-navy/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy via-transparent to-navy/60" />
      </motion.div>

      <motion.div style={{ opacity }} className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 pt-32 w-full">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
          <Overline>Evidence-Based Physiotherapy Care</Overline>
        </motion.div>

        <h1 className="font-serif font-medium text-5xl sm:text-7xl lg:text-8xl leading-[0.95] tracking-tight mt-6">
          <MaskLine delay={0.35}>Restore Movement.</MaskLine>
          <MaskLine delay={0.5} className="text-gold italic">Relieve Pain.</MaskLine>
          <MaskLine delay={0.65}>Rebuild Strength.</MaskLine>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.7 }}
          className="mt-8 max-w-xl text-lg text-white/75 leading-relaxed"
        >
          Personalised, hands-on care from Dr. Ninoshka Mascarenhas (PT). Book your
          session online — no DMs, no waiting.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.7 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <button
            onClick={() => navigate("/book")}
            className="group flex items-center gap-2 px-8 py-4 rounded-full bg-gold text-navy font-semibold hover:bg-gold-bright transition-colors duration-300"
            data-testid="hero-book-btn"
          >
            Book Appointment
            <ArrowUpRight size={20} className="group-hover:rotate-45 transition-transform duration-300" />
          </button>
          <a
            href="#services"
            className="px-8 py-4 rounded-full border border-gold/40 text-gold hover:bg-gold/10 transition-colors duration-300"
            data-testid="hero-services-btn"
          >
            Explore Services
          </a>
        </motion.div>
      </motion.div>

      <div className="absolute bottom-0 left-0 right-0 h-px gold-line z-10" />
    </section>
  );
};

export default function Home() {
  const navigate = useNavigate();
  const [services, setServices] = useState([]);
  const [testimonials, setTestimonials] = useState(defaultTestimonials);
  const [contact, setContact] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    api.get("/services").then((r) => setServices(r.data)).catch(() => {});
    api
      .get("/testimonials")
      .then((r) => { if (r.data && r.data.length) setTestimonials(r.data); })
      .catch(() => {});
  }, []);

  const submitContact = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.post("/contact", contact);
      toast.success("Message sent — we'll be in touch shortly.");
      setContact({ name: "", email: "", message: "" });
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="relative">
      <Navbar />
      <HeroSection navigate={navigate} />

      {/* Marquee */}
      <section className="relative z-10 py-8 border-y border-gold/20 bg-navy-light overflow-hidden">
        <Marquee speed={40} gradient={false} autoFill>
          {painAreas.concat(["Sports Injuries", "Neuro Rehab", "Posture Correction"]).map((t, i) => (
            <span key={i} className="font-serif text-2xl sm:text-3xl text-white/80 mx-16 flex items-center gap-16">
              {t} <span className="text-gold text-lg">✦</span>
            </span>
          ))}
        </Marquee>
      </section>

      {/* Approach / Manifesto */}
      <section id="approach" className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 py-28 sm:py-36">
        <Reveal><Overline>The Motion Axis Method</Overline></Reveal>
        <Reveal delay={0.1}>
          <h2 className="font-serif text-4xl sm:text-6xl tracking-tight mt-5 max-w-3xl leading-tight">
            A deliberate path from pain to <span className="text-gold italic">peak movement</span>.
          </h2>
        </Reveal>

        <div className="mt-20 space-y-2">
          {manifesto.map((m, i) => (
            <Reveal key={m.n} delay={i * 0.05}>
              <div className="group grid md:grid-cols-12 gap-4 md:gap-8 items-baseline py-8 border-t border-gold/15 hover:border-gold/40 transition-colors duration-500">
                <span className="md:col-span-3 font-serif text-6xl sm:text-7xl text-gold/40 group-hover:text-gold transition-colors duration-500">
                  {m.n}
                </span>
                <h3 className="md:col-span-3 font-serif text-3xl sm:text-4xl">{m.t}</h3>
                <p className="md:col-span-6 text-white/60 text-lg leading-relaxed">{m.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Services */}
      <SpineDivider />
      <section id="services" className="relative z-10 bg-navy-light border-b border-gold/20 py-28 sm:py-36">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-16">
            <div>
              <Reveal><Overline>Who We Help</Overline></Reveal>
              <Reveal delay={0.1}>
                <h2 className="font-serif text-4xl sm:text-6xl tracking-tight mt-5 leading-tight">
                  We help you move better,<br />feel better & <span className="text-gold italic">live better</span>.
                </h2>
              </Reveal>
            </div>
            <Reveal delay={0.2}>
              <button onClick={() => navigate("/book")} className="flex items-center gap-2 text-gold hover:gap-3 transition-all duration-300" data-testid="services-book-link">
                Book a session <ChevronRight size={18} />
              </button>
            </Reveal>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((s, i) => {
              const Icon = iconMap[s.icon] || Activity;
              return (
                <Reveal key={s.id} delay={(i % 3) * 0.08}>
                  <div className="group h-full p-8 rounded-2xl bg-navy border border-gold/20 hover:border-gold/50 hover:-translate-y-1 transition-[transform,border-color] duration-500" data-testid={`service-card-${s.id}`}>
                    <div className="w-14 h-14 rounded-full border border-gold/40 flex items-center justify-center text-gold group-hover:bg-gold group-hover:text-navy transition-colors duration-500">
                      <Icon size={24} />
                    </div>
                    <h3 className="font-serif text-2xl mt-6">{s.name}</h3>
                    <p className="text-white/55 mt-3 leading-relaxed">{s.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pain relief band */}
      <section className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 py-28 sm:py-36">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <Reveal>
            <div className="relative">
              <div className="absolute -inset-4 border border-gold/30 rounded-2xl" />
              <img src={IMG.treat3} alt="Rehabilitation" className="relative rounded-2xl w-full object-cover aspect-[4/3]" />
            </div>
          </Reveal>
          <div>
            <Reveal><Overline>Targeted Pain Relief & Recovery</Overline></Reveal>
            <Reveal delay={0.1}>
              <h2 className="font-serif text-4xl sm:text-5xl tracking-tight mt-5 leading-tight">
                Precision care for every joint.
              </h2>
            </Reveal>
            <div className="grid grid-cols-2 gap-4 mt-10">
              {painAreas.map((p, i) => (
                <Reveal key={p} delay={i * 0.05}>
                  <div className="flex items-center gap-3 p-4 rounded-xl border border-gold/20 hover:border-gold/50 transition-colors duration-400" data-testid={`pain-area-${i}`}>
                    <span className="w-2 h-2 rounded-full bg-gold" />
                    <span className="text-white/80">{p}</span>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About Dr */}
      <SpineDivider />
      <section id="about" className="relative z-10 bg-navy-light border-b border-gold/20 py-28 sm:py-36">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <Reveal><Overline>Your Physiotherapist</Overline></Reveal>
            <Reveal delay={0.1}>
              <h2 className="font-serif text-4xl sm:text-6xl tracking-tight mt-5 leading-tight">
                Dr. Ninoshka<br /><span className="text-gold italic">Mascarenhas</span> (PT)
              </h2>
            </Reveal>
            <Reveal delay={0.15}>
              <p className="text-gold text-sm tracking-[0.15em] uppercase mt-4">Physiotherapist · BPT, MPT-MSK, M.I.A.P</p>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="text-white/65 text-lg leading-relaxed mt-8 max-w-lg">
                Founder of Motion Axis Physio in Pernem, Goa. Dr. Ninoshka blends
                evidence-based clinical expertise with a genuinely personal touch — treating not just
                the symptom, but the root cause of pain and dysfunction.
              </p>
            </Reveal>
            <Reveal delay={0.3}>
              <div className="flex flex-wrap gap-8 mt-10">
                {[["500+", "Patients Treated"], ["6+", "Specialities"], ["100%", "Personalised Care"]].map(([n, l]) => (
                  <div key={l}>
                    <div className="font-serif text-4xl text-gold">{n}</div>
                    <div className="text-white/50 text-sm mt-1">{l}</div>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <div className="relative">
              <div className="absolute -inset-4 border border-gold/30 rounded-2xl" />
              <img src={IMG.doctor} alt="Dr. Ninoshka Mascarenhas" className="relative rounded-2xl w-full object-cover object-top aspect-[4/5]" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 py-28 sm:py-36">
        <Reveal><Overline>Patient Results</Overline></Reveal>
        <Reveal delay={0.1}>
          <h2 className="font-serif text-4xl sm:text-6xl tracking-tight mt-5 leading-tight max-w-2xl">
            Movement, restored.
          </h2>
        </Reveal>
        <div className="grid md:grid-cols-3 gap-6 mt-16">
          {testimonials.map((t, i) => (
            <Reveal key={t.id || t.name} delay={i * 0.1}>
              <div className="h-full p-8 rounded-2xl border border-gold/20 hover:border-gold/40 transition-colors duration-500" data-testid={`testimonial-${i}`}>
                <Quote className="text-gold" size={32} />
                <p className="font-serif text-2xl leading-snug mt-6 text-white/90">&ldquo;{t.text}&rdquo;</p>
                <div className="mt-8 pt-6 border-t border-gold/15">
                  <div className="font-semibold">{t.name}</div>
                  <div className="text-gold text-sm mt-1">{t.role}</div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* CTA + Contact */}
      <SpineDivider />
      <section id="contact" className="relative z-10 bg-navy-light py-28 sm:py-36">
        <div className="max-w-[1400px] mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-16">
          <div>
            <Reveal><Overline>Ready When You Are</Overline></Reveal>
            <Reveal delay={0.1}>
              <h2 className="font-serif text-4xl sm:text-6xl tracking-tight mt-5 leading-tight">
                Let&apos;s work towards a<br /><span className="text-gold italic">pain-free, active life</span>.
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <p className="text-white/60 text-lg mt-8 max-w-md leading-relaxed">
                Book your session online in under a minute, or send us a message and we&apos;ll reach out.
              </p>
            </Reveal>
            <Reveal delay={0.3}>
              <button onClick={() => navigate("/book")} className="group mt-10 flex items-center gap-2 px-8 py-4 rounded-full bg-gold text-navy font-semibold hover:bg-gold-bright transition-colors duration-300" data-testid="contact-book-btn">
                Book Appointment
                <ArrowUpRight size={20} className="group-hover:rotate-45 transition-transform duration-300" />
              </button>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <form onSubmit={submitContact} className="p-8 rounded-2xl bg-navy border border-gold/20 space-y-5" data-testid="contact-form">
              <div>
                <label className="text-sm text-white/60">Name</label>
                <input
                  required value={contact.name}
                  onChange={(e) => setContact({ ...contact, name: e.target.value })}
                  className="w-full mt-2 bg-navy-elevated border border-gold/20 rounded-lg px-4 py-3 focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-colors"
                  data-testid="contact-name"
                />
              </div>
              <div>
                <label className="text-sm text-white/60">Email</label>
                <input
                  required type="email" value={contact.email}
                  onChange={(e) => setContact({ ...contact, email: e.target.value })}
                  className="w-full mt-2 bg-navy-elevated border border-gold/20 rounded-lg px-4 py-3 focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-colors"
                  data-testid="contact-email"
                />
              </div>
              <div>
                <label className="text-sm text-white/60">Message</label>
                <textarea
                  required rows={4} value={contact.message}
                  onChange={(e) => setContact({ ...contact, message: e.target.value })}
                  className="w-full mt-2 bg-navy-elevated border border-gold/20 rounded-lg px-4 py-3 focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-colors resize-none"
                  data-testid="contact-message"
                />
              </div>
              <button
                type="submit" disabled={sending}
                className="w-full py-4 rounded-full bg-gold text-navy font-semibold hover:bg-gold-bright transition-colors duration-300 disabled:opacity-60"
                data-testid="contact-submit"
              >
                {sending ? "Sending..." : "Send Message"}
              </button>
            </form>
          </Reveal>
        </div>
      </section>

      <Footer />
    </div>
  );
}
