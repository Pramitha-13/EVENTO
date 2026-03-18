import { useListEventRegistrations, type Event } from "@workspace/api-client-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Loader2, Users } from "lucide-react";
import { format } from "date-fns";

interface AdminRegistrationsModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
}

export function AdminRegistrationsModal({ event, isOpen, onClose }: AdminRegistrationsModalProps) {
  const { data: registrations, isLoading } = useListEventRegistrations(event?.id || 0, {
    query: { enabled: !!event && isOpen }
  });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[700px] max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display flex items-center">
            <Users className="w-6 h-6 mr-2 text-primary" />
            Registrations
          </DialogTitle>
          <p className="text-sm text-muted-foreground mt-1">
            Showing attendees for <span className="font-semibold text-foreground">{event?.title}</span>
          </p>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto mt-4 pr-2">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-muted-foreground">
              <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
              <p>Loading registrations...</p>
            </div>
          ) : registrations?.length === 0 ? (
            <div className="py-12 text-center text-muted-foreground bg-muted/30 rounded-xl border border-dashed">
              <Users className="w-10 h-10 mx-auto mb-3 opacity-20" />
              <p>No registrations yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {registrations?.map((reg) => (
                <div key={reg.id} className="bg-card border border-border/60 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:shadow-md transition-shadow">
                  <div>
                    <h4 className="font-semibold text-foreground">{reg.name}</h4>
                    <p className="text-sm text-muted-foreground">{reg.email}</p>
                  </div>
                  <div className="flex gap-4 sm:text-right">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Roll No</p>
                      <p className="text-sm font-medium">{reg.rollNo}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Department</p>
                      <p className="text-sm font-medium">{reg.department}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
