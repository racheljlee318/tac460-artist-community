import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import NavBar from "@/components/NavBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import logo from "@/assets/tac460_logo.png";
import { clarity } from 'react-microsoft-clarity';

const projectId = "w120xygownId"

clarity.init(projectId);

const NICHES = [
  "Fine Art Artist",
  "Graphic Designer",
  "Performing Artist",
  "Car Designer",
  "Other",
];

const inputStyle = { backgroundColor: '#1e1e1e', borderColor: '#2e2e2e', color: '#ffffff' };
const labelStyle = { color: '#a0a0a0' };

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    zipCode: "",
    niche: "",
    nicheOther: "",
  });
  const [loading, setLoading] = useState(false);

  const update = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.username || !form.password) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            name: form.name,
            username: form.username,
          },
        },
      });
      if (error) throw error;

      // Update profile with extra fields
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("profiles").update({
          zip_code: form.zipCode,
          niche: form.niche === "Other" ? "Other" : form.niche,
          niche_other: form.niche === "Other" ? form.nicheOther : null,
        }).eq("user_id", user.id);
      }

      toast.success("Account created!");
      navigate("/create-avatar");
    } catch (err: any) {
      toast.error(err.message || "Signup failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: '#0f0f0f' }}>
      <Link to="/" className="absolute top-6 left-6">
        <ArrowLeft size={24} color="#888888" />
      </Link>
      <div className="max-w-2xl mx-auto px-6 py-12 animate-fade-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <img src={logo} alt="TAC460 Logo" className="w-80 h-80 invert" />
          <h2 className="text-2xl font-heading font-bold tracking-wide" style={{ color: '#ffffff' }}>Artisphere</h2>
        </div>

        <h1 className="text-3xl font-heading font-bold mb-1" style={{ color: '#ffffff' }}>Sign up</h1>
        <p className="mb-8" style={{ color: '#888888' }}>
          Already have an account?{" "}
          <Link
            to="/login"
            className="px-3 py-1 rounded-full text-sm font-medium transition-colors"
            style={{ backgroundColor: '#1e1e1e', color: '#ffffff' }}
          >
            Login here
          </Link>
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {[
            { label: "Name", field: "name", type: "text" },
            { label: "Email", field: "email", type: "email" },
            { label: "Username", field: "username", type: "text" },
            { label: "Password", field: "password", type: "password" },
            { label: "Zip Code", field: "zipCode", type: "text" },
          ].map(({ label, field, type }) => (
            <div key={field} className="flex items-center gap-4">
              <Label className="w-32 text-right text-sm font-medium shrink-0" style={labelStyle}>
                {label}
              </Label>
              <Input
                type={type}
                value={(form as any)[field]}
                onChange={(e) => update(field, e.target.value)}
                className="border"
                style={inputStyle}
              />
            </div>
          ))}

          {/* Niche dropdown */}
          <div className="flex items-start gap-4">
            <Label className="w-32 text-right text-sm font-medium shrink-0 pt-2" style={labelStyle}>
              What is your niche?
              <span className="block text-xs mt-0.5" style={{ color: '#666666' }}>
                (What medium do you use? What kind of artist are you?)
              </span>
            </Label>
            <div className="flex-1 space-y-2">
              <select
                value={form.niche}
                onChange={(e) => update("niche", e.target.value)}
                className="w-full h-10 px-3 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                style={{ backgroundColor: '#1e1e1e', borderColor: '#2e2e2e', color: '#ffffff' }}
              >
                <option value="">Select your niche</option>
                {NICHES.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              {form.niche === "Other" && (
                <Input
                  placeholder="Type your niche"
                  value={form.nicheOther}
                  onChange={(e) => update("nicheOther", e.target.value)}
                  className="border"
                  style={inputStyle}
                />
              )}
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-12 text-base font-heading font-bold rounded-lg"
              style={{ backgroundColor: '#ffffff', color: '#000000' }}
            >
              {loading ? "Creating..." : "Next"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;
