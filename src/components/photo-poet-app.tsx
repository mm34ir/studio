"use client";

import { useState, useRef, ChangeEvent } from "react";
import Image from "next/image";
import { generatePoemFromPhoto } from "@/ai/flows/generate-poem-from-photo";
import { useToast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import {
  Upload,
  Wand2,
  Copy,
  Loader2,
  Feather,
  Sparkles,
} from "lucide-react";

const POETIC_STYLES = ["Free Verse", "Haiku", "Sonnet", "Limerick", "Ode"];

export default function PhotoPoetApp() {
  const { toast } = useToast();
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageDataUri, setImageDataUri] = useState<string | null>(null);
  const [poeticStyle, setPoeticStyle] = useState<string>(POETIC_STYLES[0]);
  const [poem, setPoem] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const placeholderImage = PlaceHolderImages.find(
    (img) => img.id === "photo-uploader-placeholder"
  );

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImagePreviewUrl(URL.createObjectURL(file));

    const reader = new FileReader();
    reader.onload = (loadEvent) => {
      setImageDataUri(loadEvent.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleGeneratePoem = async () => {
    if (!imageDataUri) {
      toast({
        variant: "destructive",
        title: "No Image Selected",
        description: "Please upload a photo to generate a poem.",
      });
      return;
    }

    setIsLoading(true);
    setPoem(null);

    try {
      const result = await generatePoemFromPhoto({
        photoDataUri: imageDataUri,
        theme: poeticStyle,
      });
      setPoem(result.poem);
    } catch (error) {
      console.error("Poem generation failed:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: "Could not generate a poem. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyPoem = () => {
    if (!poem) return;
    navigator.clipboard.writeText(poem);
    toast({
      title: "Poem Copied!",
      description: "You can now share it with the world.",
    });
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center bg-background px-4 py-8 sm:px-8 sm:py-12">
      <header className="mb-8 text-center md:mb-12">
        <h1 className="font-headline text-5xl tracking-wide text-primary md:text-7xl">
          Photo Poet
        </h1>
        <p className="font-body mx-auto mt-3 max-w-2xl text-lg text-muted-foreground md:text-xl">
          Transform your pictures into poetry. Upload a photo and let AI craft a
          unique poem inspired by your image.
        </p>
      </header>

      <div className="grid w-full max-w-6xl grid-cols-1 gap-8 md:grid-cols-2 md:gap-12">
        <div className="flex flex-col gap-6">
          <Card className="overflow-hidden">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline text-2xl">
                <Upload className="h-6 w-6" />
                Upload a Photo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageChange}
                className="sr-only"
                accept="image/*"
              />
              <AspectRatio
                ratio={1}
                className="group relative cursor-pointer overflow-hidden rounded-lg border-2 border-dashed border-border transition-colors hover:border-primary"
                onClick={() => fileInputRef.current?.click()}
              >
                <Image
                  src={
                    imagePreviewUrl ||
                    placeholderImage?.imageUrl ||
                    "/placeholder.svg"
                  }
                  alt={
                    imagePreviewUrl
                      ? "Uploaded preview"
                      : "Placeholder for photo upload"
                  }
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform group-hover:scale-105"
                  data-ai-hint={placeholderImage?.imageHint}
                />
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                  <Upload className="h-10 w-10 text-white" />
                  <span className="mt-2 text-lg font-semibold text-white">
                    Click to upload
                  </span>
                </div>
              </AspectRatio>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline text-2xl">
                <Sparkles className="h-6 w-6" />
                Choose a Style
              </CardTitle>
            </CardHeader>
            <CardContent>
              <RadioGroup
                value={poeticStyle}
                onValueChange={setPoeticStyle}
                className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-2 lg:grid-cols-3"
              >
                {POETIC_STYLES.map((style) => (
                  <div key={style}>
                    <RadioGroupItem
                      value={style}
                      id={style}
                      className="sr-only"
                    />
                    <Label
                      htmlFor={style}
                      className="flex cursor-pointer items-center justify-center rounded-md border-2 border-muted bg-transparent p-3 text-center text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary peer-data-[state=checked]:text-primary-foreground sm:p-4"
                    >
                      {style}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </CardContent>
            <CardFooter>
              <Button
                onClick={handleGeneratePoem}
                disabled={!imageDataUri || isLoading}
                className="w-full"
                size="lg"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Wand2 className="mr-2 h-5 w-5" />
                    Generate Poem
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>
        </div>

        <div className="flex flex-col">
          {isLoading ? (
            <Card className="flex h-full min-h-[400px] w-full flex-col">
              <CardHeader className="flex flex-row items-center justify-between">
                <Skeleton className="h-8 w-40" />
                <Skeleton className="h-8 w-8 rounded-full" />
              </CardHeader>
              <CardContent className="flex flex-grow flex-col gap-4 pt-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/6" />
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ) : poem ? (
            <div data-state="open" className="animate-in fade-in-50 duration-500">
              <Card className="flex h-full w-full flex-col">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="font-headline text-2xl">
                      Poetic Vision
                    </CardTitle>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleCopyPoem}
                      aria-label="Copy poem"
                    >
                      <Copy className="h-5 w-5" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <Textarea
                    value={poem}
                    onChange={(e) => setPoem(e.target.value)}
                    className="h-full min-h-[300px] resize-none border-0 bg-secondary/50 p-4 text-base leading-relaxed focus-visible:ring-1"
                    placeholder="Your generated poem..."
                  />
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card className="flex h-full min-h-[400px] w-full items-center justify-center border-2 border-dashed bg-secondary/30">
              <div className="text-center text-muted-foreground">
                <Feather className="mx-auto h-12 w-12" />
                <p className="mt-4 text-lg font-medium">
                  Your poem will appear here.
                </p>
                <p className="text-sm">
                  Let&apos;s turn your photo into a masterpiece.
                </p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}
