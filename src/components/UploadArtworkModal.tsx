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
  defaultTagLabel?: string;
  availableTags?: string[];
}

const UploadArtworkModal = ({
  open,
  onClose,
  onUploaded,
  defaultTagLabel = "Add tag",
  availableTags = ["Prompt of the day",],
  
}: UploadArtworkModalProps) => {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [selectedTag, setSelectedTag] = useState(defaultTagLabel);
  const [customTag, setCustomTag] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const fileRef = useRef<HTMLInputElement>(null);
  const customTagRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const nextFile = e.target.files?.[0];
    if (!nextFile) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!allowed.includes(nextFile.type)) {
      toast.error("Only JPG, PNG, and WebP files are allowed");
      return;
    }

    if (nextFile.size > 5 * 1024 * 1024) {
      toast.error("File must be under 5MB");
      return;
    }

    setFile(nextFile);
    setPreview(URL.createObjectURL(nextFile));
  };

  const handleAddTag = () => {
    let nextTag = "";

    if (selectedTag === defaultTagLabel) return;

    if (selectedTag === "Custom") {
      nextTag = customTag.trim();
    } else {
      nextTag = selectedTag.trim();
    }

    if (!nextTag) return;

    if (selectedTags.includes(nextTag)) {
      toast.error("That tag has already been added");
      return;
    }

    setSelectedTags((prev) => [...prev, nextTag]);

    if (selectedTag === "Custom") {
      setCustomTag("");
      setTimeout(() => {
        customTagRef.current?.focus();
      }, 0);
    } else {
      setSelectedTag(defaultTagLabel);
      setCustomTag("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setSelectedTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const resetForm = () => {
    setTitle("");
    setFile(null);
    setPreview(null);
    setSelectedTag(defaultTagLabel);
    setCustomTag("");
    setSelectedTags([]);
    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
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
        tags: selectedTags,
      });

      if (insertError) throw insertError;

      toast.success("Artwork uploaded!");
      resetForm();
      onUploaded();
      onClose();
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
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
            <Label>Tags</Label>
            <div className="flex gap-2 mt-1">
              <select
                value={selectedTag}
                onChange={(e) => setSelectedTag(e.target.value)}
                className="w-full h-10 px-3 border rounded-md text-sm bg-background"
              >
                <option value={defaultTagLabel}>{defaultTagLabel}</option>
                {availableTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
                <option value="Custom">Custom</option>
              </select>

              <Button type="button" onClick={handleAddTag}>
                Add
              </Button>
            </div>

            {selectedTag === "Custom" && (
              <Input
                ref={customTagRef}
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Enter custom tag"
                className="mt-2"
              />
            )}

            {selectedTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {selectedTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="px-3 py-1 rounded-full text-xs bg-secondary text-secondary-foreground"
                  >
                    {tag} ×
                  </button>
                ))}
              </div>
            )}
          </div>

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