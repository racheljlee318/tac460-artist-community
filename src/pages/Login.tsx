import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import logo from "@/assets/tac460_logo.png";
import { clarity } from 'react-microsoft-clarity';

const projectId = "w120xygownId"

clarity.init(projectId);

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      navigate("/mypage");
    } catch (err: any) {
      toast.error(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 relative" style={{ backgroundColor: '#0f0f0f' }}>
      <Link to="/" className="absolute top-6 left-6">
        <ArrowLeft size={24} color="#888888" />
      </Link>
      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <img src={logo} alt="TAC460 Logo" className="w-40 h-40 invert" />
          <h2 className="text-2xl font-heading font-bold tracking-wide" style={{ color: '#ffffff' }}>Artisphere</h2>
        </div>

        <h1 className="text-2xl font-heading font-bold text-center mb-6" style={{ color: '#ffffff' }}>
          Login
        </h1>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <Label style={{ color: '#a0a0a0' }}>Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border"
              style={{ backgroundColor: '#1e1e1e', borderColor: '#2e2e2e', color: '#ffffff' }}
              placeholder="your@email.com"
            />
          </div>
          <div>
            <Label style={{ color: '#a0a0a0' }}>Password</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border"
              style={{ backgroundColor: '#1e1e1e', borderColor: '#2e2e2e', color: '#ffffff' }}
              placeholder="••••••••"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full h-12 font-heading font-bold rounded-lg"
            style={{ backgroundColor: '#ffffff', color: '#000000' }}
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <div className="mt-4 text-center space-y-2">
          <Link to="/signup" className="text-sm transition-colors" style={{ color: '#888888' }}>
            Don't have an account? Sign up
          </Link>
          <br />
          <Link to="/forgot-password" className="text-sm underline transition-colors" style={{ color: '#888888' }}>
            Forgot Password?
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
