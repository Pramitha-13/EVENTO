import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useCreateEvent, 
  useUpdateEvent,
  getListEventsQueryKey,
  type Event
} from "@workspace/api-client-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const eventSchema = z.object({
  title: z.string().min(3, "Title is required"),
  description: z.string().min(10, "Description is required"),
  department: z.string().min(2, "Department is required"),
  date: z.string().min(1, "Date is required"),
  time: z.string().min(1, "Time is required"),
  venue: z.string().min(2, "Venue is required"),
  registrationLink: z.string().url("Must be a valid URL").optional().or(z.literal('')),
});

type EventFormValues = z.infer<typeof eventSchema>;

interface AdminEventModalProps {
  event?: Event | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AdminEventModal({ event, isOpen, onClose }: AdminEventModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!event;

  const { register, handleSubmit, formState: { errors }, reset } = useForm<EventFormValues>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      description: "",
      department: "",
      date: "",
      time: "",
      venue: "",
      registrationLink: "",
    }
  });

  useEffect(() => {
    if (event && isOpen) {
      reset({
        title: event.title,
        description: event.description,
        department: event.department,
        date: event.date,
        time: event.time,
        venue: event.venue,
        registrationLink: event.registrationLink || "",
      });
    } else if (!event && isOpen) {
      reset({
        title: "",
        description: "",
        department: "",
        date: "",
        time: "",
        venue: "",
        registrationLink: "",
      });
    }
  }, [event, isOpen, reset]);

  const { mutate: createEvent, isPending: isCreating } = useCreateEvent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() });
        toast({ title: "Event Created successfully" });
        onClose();
      },
      onError: () => toast({ variant: "destructive", title: "Failed to create event" })
    }
  });

  const { mutate: updateEvent, isPending: isUpdating } = useUpdateEvent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() });
        toast({ title: "Event Updated successfully" });
        onClose();
      },
      onError: () => toast({ variant: "destructive", title: "Failed to update event" })
    }
  });

  const isPending = isCreating || isUpdating;

  const onSubmit = (data: EventFormValues) => {
    // The API requires registrationLink. If empty string, pass an empty string or a placeholder if API strictly requires URL.
    const payload = {
      ...data,
      registrationLink: data.registrationLink || "https://campuspulse.edu/register"
    };

    if (isEditing && event) {
      updateEvent({ id: event.id, data: payload });
    } else {
      createEvent({ data: payload });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">
            {isEditing ? "Edit Event" : "Create New Event"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Event Title</Label>
            <Input id="title" {...register("title")} />
            {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" rows={3} {...register("description")} />
            {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input id="department" {...register("department")} />
              {errors.department && <p className="text-xs text-destructive">{errors.department.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="venue">Venue</Label>
              <Input id="venue" {...register("venue")} />
              {errors.venue && <p className="text-xs text-destructive">{errors.venue.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Date (YYYY-MM-DD)</Label>
              <Input id="date" type="date" {...register("date")} />
              {errors.date && <p className="text-xs text-destructive">{errors.date.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Time (e.g. 10:00 AM)</Label>
              <Input id="time" {...register("time")} />
              {errors.time && <p className="text-xs text-destructive">{errors.time.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="registrationLink">External Registration Link (Optional)</Label>
            <Input id="registrationLink" type="url" placeholder="https://..." {...register("registrationLink")} />
            {errors.registrationLink && <p className="text-xs text-destructive">{errors.registrationLink.message}</p>}
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isEditing ? "Save Changes" : "Create Event"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
