import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Copy, Sparkles, Video, Tag, Image, FileText, Download } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface GeneratedContent {
  titles: string[];
  descriptions: string[];
  tags: string[];
  thumbnails: string[];
}

const Index = () => {
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<GeneratedContent | null>(null);

  const generateContent = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic");
      return;
    }

    setLoading(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('generate-content', {
        body: { topic: topic.trim() }
      });

      if (error) {
        console.error('Edge function error:', error);
        if (error.message.includes('429')) {
          toast.error("Rate limit exceeded. Please try again in a moment.");
        } else if (error.message.includes('402')) {
          toast.error("AI credits exhausted. Please add credits to continue.");
        } else {
          toast.error("Failed to generate content. Please try again.");
        }
        setLoading(false);
        return;
      }

      if (!data || typeof data !== 'object') {
        console.error('Invalid response data:', data);
        toast.error("Received invalid response. Please try again.");
        setLoading(false);
        return;
      }

      setResults(data as GeneratedContent);
      toast.success("Content generated successfully!");
    } catch (error) {
      console.error('Generation error:', error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const copyAllAsJSON = () => {
    if (results) {
      const json = JSON.stringify(results, null, 2);
      navigator.clipboard.writeText(json);
      toast.success("Full JSON copied to clipboard!");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <header className="border-b border-border/50 bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-6 py-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-[hsl(356,85%,45%)] shadow-lg">
                <Video className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-foreground tracking-tight">YouTube Content Strategist</h1>
                <p className="text-xs text-muted-foreground">AI-powered video optimization</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-12">
        <div className="mx-auto max-w-5xl space-y-10">
          {/* Input Section */}
          <div className="space-y-6">
            <div className="text-center space-y-3">
              <h2 className="text-3xl font-bold text-foreground tracking-tight">Generate Optimized YouTube Content</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Enter your video topic and get SEO-optimized titles, descriptions, tags, and thumbnail ideas instantly
              </p>
            </div>

            <Card className="p-8 shadow-lg border-border/50 bg-card/50 backdrop-blur-sm">
              <div className="space-y-5">
                <div>
                  <label htmlFor="topic" className="mb-3 block text-sm font-semibold text-foreground">
                    Video Topic
                  </label>
                  <Textarea
                    id="topic"
                    placeholder="e.g., Ancient Egyptian Mysteries, AI Revolution, Climate Change Solutions..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="min-h-[120px] resize-none text-base border-border/50 focus:border-primary/50 transition-colors bg-background"
                  />
                </div>
                <Button
                  onClick={generateContent}
                  disabled={loading}
                  className="w-full h-12 bg-gradient-to-r from-primary to-[hsl(356,85%,45%)] text-primary-foreground hover:opacity-90 transition-opacity shadow-md font-semibold"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <Sparkles className="mr-2 h-5 w-5 animate-pulse" />
                      Generating Content...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Generate Content
                    </>
                  )}
                </Button>
              </div>
            </Card>
          </div>

          {/* Results Section */}
          {results && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Action Bar */}
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold text-foreground">Generated Content</h3>
                <Button
                  onClick={copyAllAsJSON}
                  variant="outline"
                  size="sm"
                  className="gap-2 border-border/50 hover:bg-secondary/80"
                >
                  <Download className="h-4 w-4" />
                  Export JSON
                </Button>
              </div>

              {/* Titles */}
              <Card className="p-6 shadow-md border-border/50 bg-card/50 backdrop-blur-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">Video Titles</h2>
                    <p className="text-xs text-muted-foreground">SEO-optimized and attention-grabbing</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {results.titles.map((title, index) => (
                    <div
                      key={index}
                      className="group flex items-start gap-3 rounded-lg border border-border/50 bg-gradient-to-br from-background to-secondary/30 p-4 transition-all hover:shadow-md hover:border-primary/30"
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {index + 1}
                      </span>
                      <p className="flex-1 text-sm text-foreground leading-relaxed">{title}</p>
                      <Button
                        onClick={() => copyToClipboard(title, "Title")}
                        variant="ghost"
                        size="sm"
                        className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 h-8 w-8 p-0"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Descriptions */}
              <Card className="p-6 shadow-md border-border/50 bg-card/50 backdrop-blur-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">Video Descriptions</h2>
                    <p className="text-xs text-muted-foreground">Compelling and keyword-rich</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {results.descriptions.map((desc, index) => (
                    <div
                      key={index}
                      className="group flex items-start gap-3 rounded-lg border border-border/50 bg-gradient-to-br from-background to-secondary/30 p-4 transition-all hover:shadow-md hover:border-primary/30"
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {index + 1}
                      </span>
                      <p className="flex-1 text-sm text-foreground leading-relaxed">{desc}</p>
                      <Button
                        onClick={() => copyToClipboard(desc, "Description")}
                        variant="ghost"
                        size="sm"
                        className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 h-8 w-8 p-0"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Tags */}
              <Card className="p-6 shadow-md border-border/50 bg-card/50 backdrop-blur-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <Tag className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">YouTube Tags</h2>
                    <p className="text-xs text-muted-foreground">High-ranking keywords for discoverability</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {results.tags.map((tag, index) => (
                    <button
                      key={index}
                      onClick={() => copyToClipboard(tag, "Tag")}
                      className="group flex items-center gap-2 rounded-full border border-border/50 bg-gradient-to-br from-background to-secondary/50 px-4 py-2 text-sm text-foreground transition-all hover:border-primary/50 hover:shadow-md hover:scale-105"
                    >
                      <span>{tag}</span>
                      <Copy className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                    </button>
                  ))}
                </div>
                <Button
                  onClick={() => copyToClipboard(results.tags.join(", "), "All tags")}
                  variant="outline"
                  size="sm"
                  className="border-border/50 hover:bg-secondary/80"
                >
                  Copy All Tags
                </Button>
              </Card>

              {/* Thumbnails */}
              <Card className="p-6 shadow-md border-border/50 bg-card/50 backdrop-blur-sm">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                    <Image className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">Thumbnail Ideas</h2>
                    <p className="text-xs text-muted-foreground">Eye-catching concepts for maximum clicks</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {results.thumbnails.map((thumbnail, index) => (
                    <div
                      key={index}
                      className="group flex items-start gap-3 rounded-lg border border-border/50 bg-gradient-to-br from-background to-secondary/30 p-4 transition-all hover:shadow-md hover:border-primary/30"
                    >
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                        {index + 1}
                      </span>
                      <p className="flex-1 text-sm text-foreground leading-relaxed">{thumbnail}</p>
                      <Button
                        onClick={() => copyToClipboard(thumbnail, "Thumbnail idea")}
                        variant="ghost"
                        size="sm"
                        className="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 h-8 w-8 p-0"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 bg-card/50 backdrop-blur-sm mt-20">
        <div className="container mx-auto px-6 py-8 text-center text-sm text-muted-foreground">
          <p>Powered by AI • Designed for Content Creators</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
