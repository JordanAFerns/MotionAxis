import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LogOut, CalendarCheck, Clock, CheckCircle2, Users, Trash2, Mail, Ban, Star, Plus, CalendarOff,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { api, LOGO_URL, mediaUrl } from "@/lib/api";

const TIME_SLOTS = ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

const statusColors = {
  pending: "bg-gold/15 text-gold border-gold/30",
  confirmed: "bg-blue-500/15 text-blue-300 border-blue-400/30",
  completed: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  cancelled: "bg-red-500/15 text-red-300 border-red-400/30",
};

const StatCard = ({ icon: Icon, label, value, testid }) => (
  <div className="p-5 rounded-xl bg-navy-light border border-gold/20" data-testid={testid}>
    <div className="flex items-center justify-between">
      <span className="text-white/50 text-sm">{label}</span>
      <Icon size={18} className="text-gold" />
    </div>
    <div className="font-serif text-4xl mt-3">{value}</div>
  </div>
);

export default function AdminDashboard() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("bookings");
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [filter, setFilter] = useState("all");
  const [blockForm, setBlockForm] = useState({ date: "", time: "all" });
  const [tForm, setTForm] = useState({ name: "", role: "", text: "", rating: 5 });
  const [tVideo, setTVideo] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate("/admin/login");
  }, [user, loading, navigate]);

  const loadAll = useCallback(async () => {
    try {
      const [s, b, c, bl, t] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/bookings"),
        api.get("/admin/contacts"),
        api.get("/admin/blocks"),
        api.get("/testimonials"),
      ]);
      setStats(s.data);
      setBookings(b.data);
      setContacts(c.data);
      setBlocks(bl.data);
      setTestimonials(t.data);
    } catch {
      toast.error("Failed to load data");
    }
  }, []);

  useEffect(() => {
    if (user) loadAll();
  }, [user, loadAll]);

  const addBlock = async (e) => {
    e.preventDefault();
    if (!blockForm.date) return;
    try {
      await api.post("/admin/blocks", blockForm);
      toast.success(blockForm.time === "all" ? "Day blocked" : "Slot blocked");
      setBlockForm({ date: "", time: "all" });
      loadAll();
    } catch {
      toast.error("Could not block");
    }
  };

  const removeBlock = async (id) => {
    try {
      await api.delete(`/admin/blocks/${id}`);
      toast.success("Unblocked");
      loadAll();
    } catch {
      toast.error("Failed");
    }
  };

  const addTestimonial = async (e) => {
    e.preventDefault();
    if (!tForm.name || !tVideo) return;
    const fd = new FormData();
    fd.append("name", tForm.name);
    fd.append("role", tForm.role);
    fd.append("text", tForm.text);
    fd.append("rating", String(tForm.rating));
    fd.append("video", tVideo);
    setUploading(true);
    try {
      await api.post("/admin/testimonials", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Reel published");
      setTForm({ name: "", role: "", text: "", rating: 5 });
      setTVideo(null);
      loadAll();
    } catch (err) {
      const d = err?.response?.data?.detail;
      toast.error(typeof d === "string" ? d : "Could not add testimonial");
    } finally {
      setUploading(false);
    }
  };

  const removeTestimonial = async (id) => {
    try {
      await api.delete(`/admin/testimonials/${id}`);
      toast.success("Testimonial removed");
      loadAll();
    } catch {
      toast.error("Failed");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/admin/bookings/${id}`, { status });
      toast.success(`Marked ${status}`);
      loadAll();
    } catch {
      toast.error("Update failed");
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/admin/bookings/${id}`);
      toast.success("Booking deleted");
      loadAll();
    } catch {
      toast.error("Delete failed");
    }
  };

  const filtered = filter === "all" ? bookings : bookings.filter((b) => b.status === filter);

  if (loading || !user) return null;

  return (
    <div className="min-h-screen relative z-10">
      <header className="sticky top-0 z-20 bg-navy/80 backdrop-blur-xl border-b border-gold/20">
        <div className="max-w-[1300px] mx-auto px-5 sm:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="Motion Axis" className="h-10 w-10 object-contain" />
            <div>
              <div className="font-serif text-lg leading-none">Motion Axis Physio</div>
              <div className="text-white/45 text-xs mt-0.5">Clinic Dashboard</div>
            </div>
          </div>
          <button onClick={() => { logout(); navigate("/admin/login"); }} className="flex items-center gap-2 text-white/70 hover:text-gold transition-colors text-sm" data-testid="admin-logout-btn">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </header>

      <div className="max-w-[1300px] mx-auto px-5 sm:px-8 py-10">
        <h1 className="font-serif text-3xl sm:text-4xl mb-8">Welcome back, Dr. Ninoshka</h1>

        {stats && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
            <StatCard icon={CalendarCheck} label="Today" value={stats.today} testid="stat-today" />
            <StatCard icon={Clock} label="Pending" value={stats.pending} testid="stat-pending" />
            <StatCard icon={CheckCircle2} label="Confirmed" value={stats.confirmed} testid="stat-confirmed" />
            <StatCard icon={Users} label="Total Bookings" value={stats.total} testid="stat-total" />
            <StatCard icon={Mail} label="Messages" value={stats.contacts} testid="stat-contacts" />
          </div>
        )}

        <div className="flex gap-6 border-b border-gold/20 mb-6">
          {["bookings", "availability", "testimonials", "messages"].map((t) => (
            <button
              key={t} onClick={() => setTab(t)}
              className={`pb-3 capitalize transition-colors ${tab === t ? "text-gold border-b-2 border-gold" : "text-white/50 hover:text-white"}`}
              data-testid={`tab-${t}`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === "bookings" && (
          <>
            <div className="flex flex-wrap gap-2 mb-5">
              {["all", "pending", "confirmed", "completed", "cancelled"].map((f) => (
                <button
                  key={f} onClick={() => setFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-sm capitalize border transition-colors ${filter === f ? "bg-gold text-navy border-gold" : "border-gold/25 text-white/60 hover:border-gold/50"}`}
                  data-testid={`filter-${f}`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="space-y-3" data-testid="bookings-list">
              {filtered.length === 0 && <p className="text-white/40 py-8 text-center">No bookings here yet.</p>}
              {filtered.map((b) => (
                <div key={b.id} className="p-5 rounded-xl bg-navy-light border border-gold/20 flex flex-col lg:flex-row lg:items-center gap-4 lg:justify-between" data-testid={`booking-row-${b.id}`}>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-semibold text-lg">{b.name}</span>
                      <span className={`px-3 py-0.5 rounded-full text-xs border capitalize ${statusColors[b.status]}`}>{b.status}</span>
                    </div>
                    <div className="text-white/55 text-sm mt-1">
                      {b.service_name} · {b.date} at {b.time}
                    </div>
                    <div className="text-white/45 text-sm mt-1">{b.email} · {b.phone}</div>
                    {b.notes && <div className="text-white/40 text-sm mt-2 italic">&ldquo;{b.notes}&rdquo;</div>}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {b.status !== "confirmed" && (
                      <button onClick={() => updateStatus(b.id, "confirmed")} className="px-3 py-1.5 rounded-lg text-sm bg-blue-500/15 text-blue-300 border border-blue-400/30 hover:bg-blue-500/25 transition-colors" data-testid={`confirm-${b.id}`}>Confirm</button>
                    )}
                    {b.status !== "completed" && (
                      <button onClick={() => updateStatus(b.id, "completed")} className="px-3 py-1.5 rounded-lg text-sm bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/25 transition-colors" data-testid={`complete-${b.id}`}>Complete</button>
                    )}
                    {b.status !== "cancelled" && (
                      <button onClick={() => updateStatus(b.id, "cancelled")} className="px-3 py-1.5 rounded-lg text-sm bg-red-500/15 text-red-300 border border-red-400/30 hover:bg-red-500/25 transition-colors" data-testid={`cancel-${b.id}`}>Cancel</button>
                    )}
                    <button onClick={() => remove(b.id)} className="p-2 rounded-lg text-white/40 hover:text-red-400 transition-colors" data-testid={`delete-${b.id}`}><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {tab === "availability" && (
          <div className="grid lg:grid-cols-2 gap-8" data-testid="availability-panel">
            <form onSubmit={addBlock} className="p-6 rounded-2xl bg-navy-light border border-gold/20 h-fit space-y-5" data-testid="block-form">
              <div className="flex items-center gap-2 text-gold"><CalendarOff size={18} /> Block a date or slot</div>
              <p className="text-white/50 text-sm">Blocked dates/times are hidden from patients when they book online.</p>
              <div>
                <label className="text-sm text-white/60">Date</label>
                <input
                  type="date" required value={blockForm.date}
                  onChange={(e) => setBlockForm({ ...blockForm, date: e.target.value })}
                  className="w-full mt-2 bg-navy-elevated border border-gold/20 rounded-lg px-4 py-3 focus:border-gold outline-none transition-colors [color-scheme:dark]"
                  data-testid="block-date"
                />
              </div>
              <div>
                <label className="text-sm text-white/60">Time</label>
                <select
                  value={blockForm.time}
                  onChange={(e) => setBlockForm({ ...blockForm, time: e.target.value })}
                  className="w-full mt-2 bg-navy-elevated border border-gold/20 rounded-lg px-4 py-3 focus:border-gold outline-none transition-colors [color-scheme:dark]"
                  data-testid="block-time"
                >
                  <option value="all">Whole day</option>
                  {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <button type="submit" className="w-full py-3 rounded-full bg-gold text-navy font-semibold hover:bg-gold-bright transition-colors flex items-center justify-center gap-2" data-testid="block-submit">
                <Ban size={16} /> Block
              </button>
            </form>

            <div className="space-y-3" data-testid="blocks-list">
              <h3 className="font-serif text-xl">Blocked dates & slots</h3>
              {blocks.length === 0 && <p className="text-white/40 py-6">Nothing blocked. Patients can book any open slot.</p>}
              {blocks.map((b) => (
                <div key={b.id} className="p-4 rounded-xl bg-navy-light border border-gold/20 flex items-center justify-between" data-testid={`block-row-${b.id}`}>
                  <div>
                    <span className="font-semibold">{b.date}</span>
                    <span className="text-white/55 text-sm ml-3">{b.time === "all" ? "Whole day" : b.time}</span>
                  </div>
                  <button onClick={() => removeBlock(b.id)} className="p-2 rounded-lg text-white/40 hover:text-red-400 transition-colors" data-testid={`unblock-${b.id}`}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "testimonials" && (
          <div className="grid lg:grid-cols-2 gap-8" data-testid="testimonials-panel">
            <form onSubmit={addTestimonial} className="p-6 rounded-2xl bg-navy-light border border-gold/20 h-fit space-y-5" data-testid="testimonial-form">
              <div className="flex items-center gap-2 text-gold"><Plus size={18} /> Add a video reel</div>
              <div>
                <label className="text-sm text-white/60">Patient name</label>
                <input
                  required value={tForm.name}
                  onChange={(e) => setTForm({ ...tForm, name: e.target.value })}
                  className="w-full mt-2 bg-navy-elevated border border-gold/20 rounded-lg px-4 py-3 focus:border-gold outline-none transition-colors"
                  data-testid="testimonial-name"
                />
              </div>
              <div>
                <label className="text-sm text-white/60">Condition / label (optional)</label>
                <input
                  value={tForm.role}
                  onChange={(e) => setTForm({ ...tForm, role: e.target.value })}
                  className="w-full mt-2 bg-navy-elevated border border-gold/20 rounded-lg px-4 py-3 focus:border-gold outline-none transition-colors"
                  data-testid="testimonial-role"
                />
              </div>
              <div>
                <label className="text-sm text-white/60">Video reel (vertical 9:16 works best)</label>
                <input
                  type="file" accept="video/*" required
                  onChange={(e) => setTVideo(e.target.files?.[0] || null)}
                  className="w-full mt-2 text-sm text-white/70 file:mr-4 file:py-2.5 file:px-4 file:rounded-full file:border-0 file:bg-gold file:text-navy file:font-semibold file:cursor-pointer hover:file:bg-gold-bright"
                  data-testid="testimonial-video"
                />
                {tVideo && <p className="text-white/45 text-xs mt-2">{tVideo.name} · {(tVideo.size / (1024 * 1024)).toFixed(1)} MB</p>}
              </div>
              <div>
                <label className="text-sm text-white/60">Caption (optional)</label>
                <textarea
                  rows={2} value={tForm.text}
                  onChange={(e) => setTForm({ ...tForm, text: e.target.value })}
                  className="w-full mt-2 bg-navy-elevated border border-gold/20 rounded-lg px-4 py-3 focus:border-gold outline-none transition-colors resize-none"
                  data-testid="testimonial-text"
                />
              </div>
              <div>
                <label className="text-sm text-white/60">Rating</label>
                <div className="flex gap-2 mt-2" data-testid="testimonial-rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button type="button" key={n} onClick={() => setTForm({ ...tForm, rating: n })} data-testid={`rating-${n}`}>
                      <Star size={22} className={n <= tForm.rating ? "text-gold fill-gold" : "text-white/25"} />
                    </button>
                  ))}
                </div>
              </div>
              <button type="submit" disabled={uploading || !tVideo} className="w-full py-3 rounded-full bg-gold text-navy font-semibold hover:bg-gold-bright transition-colors disabled:opacity-50 disabled:cursor-not-allowed" data-testid="testimonial-submit">
                {uploading ? "Uploading…" : "Publish Reel"}
              </button>
            </form>

            <div className="space-y-3" data-testid="testimonials-list">
              <h3 className="font-serif text-xl">Published reels</h3>
              {testimonials.length === 0 && <p className="text-white/40 py-6">None yet. Upload your first patient reel.</p>}
              {testimonials.map((t) => (
                <div key={t.id} className="p-4 rounded-xl bg-navy-light border border-gold/20 flex gap-4" data-testid={`testimonial-row-${t.id}`}>
                  {t.video_url ? (
                    <video src={mediaUrl(t.video_url)} className="w-16 h-24 object-cover rounded-lg bg-black shrink-0" muted playsInline preload="metadata" />
                  ) : (
                    <div className="w-16 h-24 rounded-lg bg-navy-elevated shrink-0 flex items-center justify-center text-gold/40"><Star size={18} /></div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        {Array.from({ length: t.rating || 5 }).map((_, i) => <Star key={i} size={13} className="text-gold fill-gold" />)}
                      </div>
                      <button onClick={() => removeTestimonial(t.id)} className="p-2 rounded-lg text-white/40 hover:text-red-400 transition-colors" data-testid={`delete-testimonial-${t.id}`}><Trash2 size={16} /></button>
                    </div>
                    <div className="mt-2 text-sm"><span className="font-semibold">{t.name}</span>{t.role && <span className="text-gold"> · {t.role}</span>}</div>
                    {t.text && <p className="text-white/55 text-sm mt-1 line-clamp-2">{t.text}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "messages" && (
          <div className="space-y-3" data-testid="messages-list">
            {contacts.length === 0 && <p className="text-white/40 py-8 text-center">No messages yet.</p>}
            {contacts.map((c) => (
              <div key={c.id} className="p-5 rounded-xl bg-navy-light border border-gold/20" data-testid={`message-row-${c.id}`}>
                <div className="flex items-center gap-3">
                  <span className="font-semibold">{c.name}</span>
                  <span className="text-gold text-sm">{c.email}</span>
                </div>
                <p className="text-white/60 mt-2 leading-relaxed">{c.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
