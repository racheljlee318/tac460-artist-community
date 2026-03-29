import { Link } from "react-router-dom";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/tac460_logo.png";
import { clarity } from 'react-microsoft-clarity';

const projectId = "w120xygownId"

clarity.init(projectId);

const Landing = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4" style={{ backgroundColor: '#0f0f0f' }}>
      <div className="flex flex-col items-center gap-10 animate-fade-in">
        {/* Logo */}
        <img src={logo} alt="TAC460 Logo" className="w-80 h-80 invert" />
        <h2 className="text-2xl font-heading font-bold tracking-wide" style={{ color: '#ffffff' }}>Artisphere</h2>

        {/* Buttons */}
        <div className="w-72 flex flex-col gap-4">
          <Link to="/login">
            <Button
              className="w-full h-14 text-lg font-heading font-bold rounded-lg"
              style={{ backgroundColor: '#ffffff', color: '#000000' }}
            >
              Login
            </Button>
          </Link>
          <Link to="/signup">
            <Button
              className="w-full h-14 text-lg font-heading font-bold rounded-lg"
              style={{ backgroundColor: '#1e1e1e', color: '#ffffff', border: '1px solid #2e2e2e' }}
            >
              Sign-up
            </Button>
          </Link>
        </div>

        <Link
          to="/forgot-password"
          className="text-sm underline transition-colors"
          style={{ color: '#888888' }}
        >
          Forgot Password?
        </Link>
      </div>
    </div>
  );
};

export default Landing;