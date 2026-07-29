import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import Marquee from "react-fast-marquee";
import { toast } from "sonner";
import {
  ArrowUpRight, Activity, HeartPulse, Brain, Baby, Bone, Waves,
  Quote, ChevronRight, Volume2, VolumeX, Play,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SpineDivider } from "@/components/SpineDivider";
import { Reveal, MaskLine, Overline } from "@/components/Reveal";
import { api, IMG, mediaUrl } from "@/lib/api";

const iconMap = {
  spine: Waves, activity: Activity, "heart-pulse": HeartPulse,
  brain: Brain, baby: Baby, bone: Bone,
};

// Instagram Reel-style testimonial video card
const ReelCard = ({ t, index }) => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  // Only play the reel while it is visible in the viewport
  useEffect(() => {
    const el = containerRef.current;
    const vid = videoRef.current;
    if (!el || !vid) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          vid.play().then(() => setPlaying(true)).catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.5 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const toggleSound = (e) => {
    e.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (v.paused) v.play().catch(() => {});
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) { v.play().catch(() => {}); setPlaying(true); }
    else { v.pause(); setPlaying(false); }
  };

  return (
    <div
      ref={containerRef}
      className="relative rounded-2xl overflow-hidden border border-gold/20 aspect-[9/16] bg-black group cursor-pointer"
      onClick={togglePlay}
      data-testid={`testimonial-reel-${index}`}
    >
      <video
        ref={videoRef}
        src={mediaUrl(t.video_url)}
        className="w-full h-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        data-testid={`reel-video-${index}`}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10 pointer-events-none" />

      {!playing && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-14 h-14 rounded-full bg-gold/90 text-navy flex items-center justify-center">
            <Play size={24} fill="currentColor" />
          </div>
        </div>
      )}

      <button
        onClick={toggleSound}
        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 backdrop-blur text-white flex items-center justify-center hover:bg-gold hover:text-navy transition-colors"
        data-testid={`reel-mute-${index}`}
        aria-label={muted ? "Unmute" : "Mute"}
      >
        {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>

      <div className="absolute bottom-0 inset-x-0 p-4">
        <div className="font-serif text-lg leading-tight">{t.name}</div>
        {t.role && <div className="text-gold text-xs mt-0.5">{t.role}</div>}
      </div>
    </div>
  );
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
              {t} <Activity className="text-gold" size={20} strokeWidth={2.4} />
            </span>
          ))}
        </Marquee>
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

          <div className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory -mx-5 px-5 sm:mx-0 sm:px-1" data-testid="services-scroller">
            {services.map((s, i) => {
              const Icon = iconMap[s.icon] || Activity;
              return (
                <Reveal key={s.id} delay={(i % 3) * 0.08} className="snap-start shrink-0 w-[80%] sm:w-[340px]">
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

      {/* Testimonials — Instagram Reel style video cards */}
      <section className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 py-28 sm:py-36">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <Reveal><Overline>Patient Results</Overline></Reveal>
            <Reveal delay={0.1}>
              <h2 className="font-serif text-4xl sm:text-6xl tracking-tight mt-5 leading-tight max-w-2xl">
                Movement, restored.
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.15}>
            <span className="text-white/40 text-sm">Swipe to watch &rarr;</span>
          </Reveal>
        </div>
        <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory -mx-5 px-5 sm:mx-0 sm:px-1 mt-12" data-testid="testimonials-scroller">
          {testimonials.map((t, i) => (
            <Reveal key={t.id || t.name} delay={(i % 3) * 0.08} className="snap-start shrink-0 w-[260px] sm:w-[280px]">
              {t.video_url ? (
                <ReelCard t={t} index={i} />
              ) : (
                <div className="h-full min-h-[380px] p-8 rounded-2xl border border-gold/20 flex flex-col" data-testid={`testimonial-${i}`}>
                  <Quote className="text-gold" size={30} />
                  <p className="font-serif text-xl leading-snug mt-5 text-white/90 flex-1">&ldquo;{t.text}&rdquo;</p>
                  <div className="mt-6 pt-5 border-t border-gold/15">
                    <div className="font-semibold">{t.name}</div>
                    <div className="text-gold text-sm mt-1">{t.role}</div>
                  </div>
                </div>
              )}
            </Reveal>
          ))}
        </div>
      </section>

      {/* Approach / Method — compact, secondary */}
      <section id="approach" className="relative z-10 max-w-[1400px] mx-auto px-5 sm:px-8 pt-4 pb-20 sm:pb-24">
        <Reveal>
          <div className="flex items-center gap-4 mb-8">
            <Overline>The Motion Axis Method</Overline>
            <div className="h-px flex-1 bg-gold/15" />
          </div>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {manifesto.map((m, i) => (
            <Reveal key={m.n} delay={i * 0.05}>
              <div className="h-full p-5 rounded-xl border border-gold/15 hover:border-gold/40 transition-colors duration-400" data-testid={`method-step-${i}`}>
                <div className="font-serif text-2xl text-gold/50">{m.n}</div>
                <div className="font-serif text-lg mt-1">{m.t}</div>
                <p className="text-white/50 text-sm mt-2 leading-relaxed">{m.d}</p>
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
