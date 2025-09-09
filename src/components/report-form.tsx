'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Lightbulb, Loader2, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { getDescriptionImprovementSuggestions } from '@/ai/flows/description-improvement-suggestions';
import { Separator } from './ui/separator';

const MAX_FILE_SIZE = 5000000; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

const formSchema = z.object({
  requestType: z.string({ required_error: "Please select a request type." }).min(1, "Please select a request type."),
  address: z.string().min(5, "A valid address is required."),
  description: z.string().min(10, "Please describe the issue in at least 10 characters.").max(500, "Description must be 500 characters or less."),
  photo: z
    .custom<FileList>()
    .refine((files) => !files || files.length <= 1, "Only one image is allowed.")
    .refine((files) => !files || files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
    .refine(
      (files) => !files || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
      ".jpg, .jpeg, .png and .webp files are accepted."
    )
    .optional(),
});

export type FormValues = z.infer<typeof formSchema>;

type ReportFormProps = {
  onSubmit: (data: FormValues) => void;
};

export default function ReportForm({ onSubmit }: ReportFormProps) {
  const { toast } = useToast();
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      requestType: '',
      address: '',
      description: '',
    },
  });

  async function handleGetSuggestions() {
    const description = form.getValues("description");
    if (!description || description.length < 10) {
      toast({
        title: "Description too short",
        description: "Please enter at least 10 characters before getting suggestions.",
        variant: "destructive",
      });
      return;
    }
    setIsGenerating(true);
    setSuggestions([]);
    try {
      const result = await getDescriptionImprovementSuggestions({ description });
      setSuggestions(result.suggestions);
      setPopoverOpen(true);
    } catch (error) {
      console.error(error);
      toast({
        title: "Error Getting Suggestions",
        description: "Could not get suggestions at this time. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle>New Service Request</CardTitle>
        <CardDescription>Fill out the form below to report a non-emergency issue.</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="requestType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Request Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an issue type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Pothole">Pothole</SelectItem>
                        <SelectItem value="Broken Streetlight">Broken Streetlight</SelectItem>
                        <SelectItem value="Graffiti">Graffiti</SelectItem>
                        <SelectItem value="Tree Debris">Tree Debris</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location Address</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 123 Main St, Anytown" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Textarea
                        placeholder="Provide details about the issue, like size, color, or specific location."
                        className="resize-y"
                        rows={5}
                        {...field}
                      />
                    </FormControl>
                    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                        <PopoverTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="absolute bottom-2 right-2 h-7 bg-accent/20 text-accent-foreground hover:bg-accent/40"
                                onClick={handleGetSuggestions}
                                disabled={isGenerating}
                            >
                                {isGenerating ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Lightbulb className="h-4 w-4" />
                                )}
                                <span className="ml-2 hidden sm:inline">Improve</span>
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-80" align="end">
                            <div className="space-y-4">
                               <div className="space-y-1">
                                 <h4 className="font-medium leading-none flex items-center gap-2"><Sparkles className="w-4 h-4 text-accent"/> AI Suggestions</h4>
                                 <p className="text-sm text-muted-foreground">Click a suggestion to use it.</p>
                               </div>
                               <div className="space-y-2">
                                    {suggestions.length > 0 ? (
                                        suggestions.map((s, i) => (
                                        <div key={i}>
                                            <Button
                                                variant="ghost"
                                                className="w-full justify-start text-left h-auto"
                                                onClick={() => {
                                                    form.setValue('description', s, { shouldValidate: true });
                                                    setPopoverOpen(false);
                                                }}
                                                >
                                                {s}
                                            </Button>
                                            {i < suggestions.length - 1 && <Separator />}
                                        </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground">No suggestions available.</p>
                                    )}
                               </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
                control={form.control}
                name="photo"
                render={({ field: { onChange, ...fieldProps } }) => (
                    <FormItem>
                        <FormLabel>Photo (Optional)</FormLabel>
                        <FormControl>
                            <Input 
                                type="file" 
                                accept="image/png, image/jpeg, image/webp"
                                onChange={(e) => onChange(e.target.files)}
                                {...fieldProps}
                            />
                        </FormControl>
                        <FormDescription>Upload one photo of the issue (max 5MB).</FormDescription>
                        <FormMessage />
                    </FormItem>
                )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Generate Request Draft
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
