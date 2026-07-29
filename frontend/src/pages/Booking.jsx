import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { format } from "date-fns";
import { ArrowLeft, Check, Clock, CalendarDays, Activity } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Navbar } from "@/components/Navbar";
import { Overline } from "@/components/Reveal";
import { api } from "@/lib/api";

const steps = ["Service", "Date & Time", "Your Details"];

export default function Booking() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState(null);
  const [slots, setSlots] = useState([]);
  const [dayBlocked, setDayBlocked] = useState(false);
  const [time, setTime] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [details, setDetails] = useState({ name: "", email: "", phone: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    api.get("/services").then((r) => setServices(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!date) return;
    setLoadingSlots(true);
    setTime("");
    const ds = format(date, "yyyy-MM-dd");
    api.get(`/availability?date=${ds}`)
      .then((r) => { setSlots(r.data.slots); setDayBlocked(!!r.data.day_blocked); })
      .catch(() => { setSlots([]); setDayBlocked(false); })
      .finally(() => setLoadingSlots(false));
  }, [date]);

  const selectedService = services.find((s) => s.id === serviceId);

  const canNext = () => {
    if (step === 0) return !!serviceId;
    if (step === 1) return !!date && !!time;
    return false;
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      await api.post("/bookings", {
        ...details,
        service_id: serviceId,
        date: format(date, "yyyy-MM-dd"),
        time,
      });
      setDone(true);
    } catch (e) {
      const msg = e?.response?.data?.detail || "Booking failed. Please try again.";
      toast.error(typeof msg === "string" ? msg : "Booking failed.");
      if (e?.response?.status === 409) setStep(1);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen relative">
        <Navbar />
        <div className="max-w-2xl mx-auto px-5 pt-40 pb-24 text-center relative z-10">
          <motion.div
            initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", duration: 0.8 }}
            className="w-24 h-24 rounded-full bg-gold text-navy flex items-center justify-center mx-auto"
          >
            <Check size={48} />
          </motion.div>
          <h1 className="font-serif text-4xl sm:text-5xl mt-8" data-testid="booking-success">Appointment Requested</h1>
          <p className="text-white/65 text-lg mt-5 leading-relaxed">
            Thank you, {details.name.split(" ")[0]}. Your {selectedService?.name} session for{" "}
            <span className="text-gold">{format(date, "EEEE, MMM d")} at {time}</span> has been received.
            We&apos;ll confirm shortly.
          </p>
          <button onClick={() => navigate("/")} className="mt-10 px-8 py-4 rounded-full border border-gold/40 text-gold hover:bg-gold/10 transition-colors" data-testid="booking-home-btn">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <Navbar />
      <div className="max-w-3xl mx-auto px-5 sm:px-8 pt-32 pb-24 relative z-10">
        <button onClick={() => (step === 0 ? navigate("/") : setStep(step - 1))} className="flex items-center gap-2 text-white/60 hover:text-gold transition-colors mb-8" data-testid="booking-back-btn">
          <ArrowLeft size={18} /> {step === 0 ? "Home" : "Back"}
        </button>

        <Overline>Book Your Session</Overline>
        <h1 className="font-serif text-4xl sm:text-6xl tracking-tight mt-4 mb-10">
          Reserve your <span className="text-gold italic">appointment</span>.
        </h1>

        {/* stepper */}
        <div className="flex items-center gap-3 mb-12">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-3 flex-1">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors duration-400 ${i <= step ? "bg-gold text-navy" : "border border-gold/30 text-white/40"}`}>
                {i < step ? <Check size={16} /> : i + 1}
              </div>
              <span className={`text-sm hidden sm:block ${i <= step ? "text-white" : "text-white/40"}`}>{s}</span>
              {i < steps.length - 1 && <div className={`flex-1 h-px ${i < step ? "bg-gold" : "bg-gold/20"}`} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.4 }}
          >
            {step === 0 && (
              <div className="grid sm:grid-cols-2 gap-4" data-testid="step-service">
                {services.map((s) => (
                  <button
                    key={s.id} onClick={() => setServiceId(s.id)}
                    className={`text-left p-6 rounded-2xl border transition-[border-color,background-color] duration-300 ${serviceId === s.id ? "border-gold bg-gold/10" : "border-gold/20 hover:border-gold/50"}`}
                    data-testid={`select-service-${s.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <Activity className="text-gold" size={22} />
                      {serviceId === s.id && <Check className="text-gold" size={20} />}
                    </div>
                    <h3 className="font-serif text-xl mt-4">{s.name}</h3>
                    <p className="text-white/55 text-sm mt-2 leading-relaxed">{s.desc}</p>
                  </button>
                ))}
              </div>
            )}

            {step === 1 && (
              <div className="grid md:grid-cols-2 gap-8" data-testid="step-datetime">
                <div>
                  <div className="flex items-center gap-2 text-white/70 mb-4"><CalendarDays size={18} className="text-gold" /> Select a date</div>
                  <div className="rounded-2xl border border-gold/20 p-3 bg-navy-light inline-block">
                    <Calendar
                      mode="single" selected={date} onSelect={setDate}
                      disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0)) || d.getDay() === 0}
                      data-testid="booking-calendar"
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2 text-white/70 mb-4"><Clock size={18} className="text-gold" /> Available times</div>
                  {!date && <p className="text-white/40">Pick a date to see available slots.</p>}
                  {date && loadingSlots && <p className="text-white/40">Loading slots...</p>}
                  {date && !loadingSlots && dayBlocked && (
                    <p className="text-gold/80" data-testid="day-blocked-msg">This date is fully booked / unavailable. Please choose another day.</p>
                  )}
                  {date && !loadingSlots && !dayBlocked && (
                    <div className="grid grid-cols-3 gap-3" data-testid="time-slots">
                      {slots.map((s) => (
                        <button
                          key={s.time} disabled={!s.available} onClick={() => setTime(s.time)}
                          className={`py-3 rounded-lg text-sm border transition-[border-color,background-color] duration-300 ${
                            time === s.time ? "bg-gold text-navy border-gold font-semibold"
                            : s.available ? "border-gold/25 hover:border-gold/60 text-white"
                            : "border-white/5 text-white/25 line-through cursor-not-allowed"
                          }`}
                          data-testid={`slot-${s.time}`}
                        >
                          {s.time}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5" data-testid="step-details">
                <div className="p-5 rounded-xl bg-gold/10 border border-gold/30 text-sm">
                  <span className="text-gold font-semibold">{selectedService?.name}</span>
                  <span className="text-white/60"> · {date && format(date, "EEE, MMM d")} · {time}</span>
                </div>
                {[
                  ["name", "Full Name", "text"],
                  ["email", "Email", "email"],
                  ["phone", "Phone Number", "tel"],
                ].map(([k, label, type]) => (
                  <div key={k}>
                    <label className="text-sm text-white/60">{label}</label>
                    <input
                      type={type} required value={details[k]}
                      onChange={(e) => setDetails({ ...details, [k]: e.target.value })}
                      className="w-full mt-2 bg-navy-light border border-gold/20 rounded-lg px-4 py-3 focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-colors"
                      data-testid={`booking-${k}`}
                    />
                  </div>
                ))}
                <div>
                  <label className="text-sm text-white/60">Notes (optional)</label>
                  <textarea
                    rows={3} value={details.notes}
                    onChange={(e) => setDetails({ ...details, notes: e.target.value })}
                    className="w-full mt-2 bg-navy-light border border-gold/20 rounded-lg px-4 py-3 focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-colors resize-none"
                    data-testid="booking-notes"
                  />
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="mt-12">
          {step < 2 ? (
            <button
              disabled={!canNext()} onClick={() => setStep(step + 1)}
              className="w-full py-4 rounded-full bg-gold text-navy font-semibold hover:bg-gold-bright transition-colors duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
              data-testid="booking-next-btn"
            >
              Continue
            </button>
          ) : (
            <button
              disabled={submitting || !details.name || !details.email || !details.phone}
              onClick={submit}
              className="w-full py-4 rounded-full bg-gold text-navy font-semibold hover:bg-gold-bright transition-colors duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
              data-testid="booking-confirm-btn"
            >
              {submitting ? "Confirming..." : "Confirm Appointment"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
