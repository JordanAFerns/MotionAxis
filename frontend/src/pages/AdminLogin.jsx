import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { LOGO_URL } from "@/lib/api";

export default function AdminLogin() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate("/admin");
  }, [user, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back");
      navigate("/admin");
    } catch (err) {
      const d = err?.response?.data?.detail;
      toast.error(typeof d === "string" ? d : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-5 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <img src={LOGO_URL} alt="Motion Axis" className="h-16 w-16 object-contain rounded-full mx-auto" />
          <h1 className="font-serif text-3xl mt-5">Clinic Login</h1>
          <p className="text-white/50 mt-2 flex items-center justify-center gap-2 text-sm"><Lock size={14} /> Motion Axis Admin</p>
        </div>
        <form onSubmit={submit} className="p-8 rounded-2xl bg-navy-light border border-gold/20 space-y-5" data-testid="admin-login-form">
          <div>
            <label className="text-sm text-white/60">Email</label>
            <input
              type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-2 bg-navy-elevated border border-gold/20 rounded-lg px-4 py-3 focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-colors"
              data-testid="admin-email"
            />
          </div>
          <div>
            <label className="text-sm text-white/60">Password</label>
            <input
              type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-2 bg-navy-elevated border border-gold/20 rounded-lg px-4 py-3 focus:border-gold focus:ring-1 focus:ring-gold outline-none transition-colors"
              data-testid="admin-password"
            />
          </div>
          <button
            type="submit" disabled={loading}
            className="w-full py-3.5 rounded-full bg-gold text-navy font-semibold hover:bg-gold-bright transition-colors duration-300 disabled:opacity-60"
            data-testid="admin-login-btn"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
