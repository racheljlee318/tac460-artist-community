import { Textarea } from "@/components/ui/textarea";

interface WordCountTextareaProps {
  value: string;
  onChange: (value: string) => void;
  maxWords: number;
  placeholder?: string;
  className?: string;
  rows?: number;
}

const countWords = (text: string) =>
  text.trim() === "" ? 0 : text.trim().split(/\s+/).length;

const WordCountTextarea = ({
  value,
  onChange,
  maxWords,
  placeholder,
  className,
  rows = 4,
}: WordCountTextareaProps) => {
  const wordCount = countWords(value);
  const isOver = wordCount > maxWords;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    const newCount = countWords(newValue);
    if (newCount <= maxWords) {
      onChange(newValue);
    } else {
      // Allow if deleting text
      if (newValue.length < value.length) {
        onChange(newValue);
      }
    }
  };

  return (
    <div className="space-y-1">
      <Textarea
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        className={className}
        rows={rows}
      />
      <p className={`text-xs text-right ${isOver ? "text-destructive" : "text-muted-foreground"}`}>
        {wordCount}/{maxWords} words
      </p>
    </div>
  );
};

export { countWords };
export default WordCountTextarea;
