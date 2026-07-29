import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  LogOut, CalendarCheck, Clock, CheckCircle2, Users, Trash2, Mail,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { api, LOGO_URL } from "@/lib/api";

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
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!loading && !user) navigate("/admin/login");
  }, [user, loading, navigate]);

  const loadAll = useCallback(async () => {
    try {
      const [s, b, c] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/bookings"),
        api.get("/admin/contacts"),
      ]);
      setStats(s.data);
      setBookings(b.data);
      setContacts(c.data);
    } catch {
      toast.error("Failed to load data");
    }
  }, []);

  useEffect(() => {
    if (user) loadAll();
  }, [user, loadAll]);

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
            <img src={LOGO_URL} alt="Motion Axis" className="h-10 w-10 object-contain rounded-full" />
            <div>
              <div className="font-serif text-lg leading-none">Motion Axis</div>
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
          {["bookings", "messages"].map((t) => (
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
