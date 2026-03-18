import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQueryClient } from "@tanstack/react-query";
import { 
  useRegisterForEvent, 
  getListEventRegistrationsQueryKey 
} from "@workspace/api-client-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { CalendarCheck, Loader2 } from "lucide-react";

const registrationSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  rollNo: z.string().min(2, "Roll Number is required"),
  department: z.string().min(2, "Department is required"),
  email: z.string().email("Invalid email address"),
});

type RegistrationFormValues = z.infer<typeof registrationSchema>;

interface RegistrationModalProps {
  eventId: number;
  eventTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

export function RegistrationModal({ eventId, eventTitle, isOpen, onClose }: RegistrationModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, formState: { errors }, reset } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationSchema),
  });

  const { mutate: submitRegistration, isPending } = useRegisterForEvent({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListEventRegistrationsQueryKey(eventId) });
        toast({
          title: "Registration Successful!",
          description: `You are now registered for ${eventTitle}.`,
        });
        reset();
        onClose();
      },
      onError: (error: any) => {
        toast({
          variant: "destructive",
          title: "Registration Failed",
          description: error.message || "Something went wrong. Please try again.",
        });
      }
    }
  });

  const onSubmit = (data: RegistrationFormValues) => {
    submitRegistration({ id: eventId, data });
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px] p-0 overflow-hidden bg-card border-border/50 rounded-2xl">
        <div className="bg-primary px-6 py-8 text-primary-foreground text-center">
          <div className="w-12 h-12 bg-primary-foreground/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <CalendarCheck className="w-6 h-6 text-accent" />
          </div>
          <DialogTitle className="text-2xl font-display mb-1">Reserve Your Spot</DialogTitle>
          <DialogDescription className="text-primary-foreground/80">
            Registering for: <span className="font-semibold text-white">{eventTitle}</span>
          </DialogDescription>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input 
              id="name" 
              placeholder="Jane Doe" 
              {...register("name")} 
              className="bg-background focus-visible:ring-primary/20"
            />
            {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="rollNo">Roll Number / Student ID</Label>
            <Input 
              id="rollNo" 
              placeholder="CS2024-001" 
              {...register("rollNo")} 
              className="bg-background focus-visible:ring-primary/20"
            />
            {errors.rollNo && <p className="text-xs text-destructive">{errors.rollNo.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <Input 
              id="department" 
              placeholder="Computer Science" 
              {...register("department")} 
              className="bg-background focus-visible:ring-primary/20"
            />
            {errors.department && <p className="text-xs text-destructive">{errors.department.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">University Email</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="jane.doe@university.edu" 
              {...register("email")} 
              className="bg-background focus-visible:ring-primary/20"
            />
            {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="bg-primary hover:bg-primary/90 min-w-[120px]">
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Complete Registration"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
