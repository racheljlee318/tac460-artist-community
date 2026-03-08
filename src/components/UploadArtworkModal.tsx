import { useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Upload } from "lucide-react";

interface UploadArtworkModalProps {
  open: boolean;
  onClose: () => void;
  onUploaded: () => void;
  defaultTag?: string;
  availableTags?: string[];
}

const UploadArtworkModal = ({
  open,
  onClose, 
  onUploaded,
  defaultTag = "Prompt of the day",
  availableTags = ["Prompt of the day", "Other"],
 }: UploadArtworkModalProps) => {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [selectedTag, setSelectedTag] = useState(defaultTag);
  const [customTag, setCustomTag] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(f.type)) {
      toast.error("Only JPG, PNG, and WebP files are allowed");
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      toast.error("File must be under 5MB");
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async () => {
    const finalTag = selectedTag === "Other" ? customTag.trim() : selectedTag;

    if (!user || !file || !title.trim()) {
      toast.error("Please add a title and image");
      return;
    }
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("artworks")
        .upload(path, file);
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("artworks")
        .getPublicUrl(path);

      const { error: insertError } = await supabase.from("artworks").insert({
        user_id: user.id,
        title: title.trim(),
        image_url: urlData.publicUrl,
        tag: finalTag,
      });
      if (insertError) throw insertError;

      toast.success("Artwork uploaded!");
      setTitle("");
      setFile(null);
      setPreview(null);
      setSelectedTag(defaultTag);
      setCustomTag("");
      onUploaded();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading">Upload Artwork</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Artwork title"
              maxLength={100}
            />
          </div>

          <div>
            <Label>Tag</Label>
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full mt-1 h-10 rounded-md border border-input bg-background px-3 text-sm"
            >
              {availableTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>


          {selectedTag === "Other" && (
            <div>
              <Label>Custom Tag</Label>
              <Input
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                placeholder="Enter your own tag"
                maxLength={50}
              />
            </div>
          )}

          <div>
            <Label>Image</Label>
            <div
              onClick={() => fileRef.current?.click()}
              className="mt-1 border-2 border-dashed border-border rounded-md p-8 text-center cursor-pointer hover:bg-muted transition-colors"
            >
              {preview ? (
                <img src={preview} alt="Preview" className="max-h-48 mx-auto rounded" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <Upload size={32} />
                  <span className="text-sm">Click to select image</span>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
          <Button
            onClick={handleSubmit}
            disabled={uploading || !title.trim() || !file}
            className="w-full"
          >
            {uploading ? "Uploading..." : "Save Artwork"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UploadArtworkModal;
