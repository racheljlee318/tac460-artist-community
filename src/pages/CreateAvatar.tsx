import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import NavBar from "@/components/NavBar";
import AvatarBuilder from "@/components/AvatarBuilder";
import { AvatarConfig } from "@/components/AvatarRenderer";
import { toast } from "sonner";
import { clarity } from 'react-microsoft-clarity';

const projectId = "w120xygownId"

clarity.init(projectId);

const CreateAvatar = () => {
  const navigate = useNavigate();
  const { user, refreshProfile } = useAuth();
  const [saving, setSaving] = useState(false);

  const handleSave = async (config: AvatarConfig) => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_config: config as any })
        .eq("user_id", user.id);
      if (error) throw error;
      await refreshProfile();
      toast.success("Avatar created!");
      navigate("/mypage");
    } catch (err: any) {
      toast.error(err.message || "Failed to save avatar");
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = () => {
    navigate("/mypage");
  };

  return (
    <div className="min-h-screen bg-background">
      <NavBar />
      <div className="max-w-4xl mx-auto px-6 py-10 animate-fade-in">
        <h1 className="text-3xl font-heading font-bold mb-2">Design Your Avatar</h1>
        <p className="text-muted-foreground mb-8">
          Customize your profile avatar by choosing a head shape, body shape, pattern, and color.
        </p>
        <AvatarBuilder onSave={handleSave} onSkip={handleSkip} saving={saving} />
      </div>
    </div>
  );
};

export default CreateAvatar;
