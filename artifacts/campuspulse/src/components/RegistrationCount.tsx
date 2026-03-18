import { useListEventRegistrations } from "@workspace/api-client-react";
import { Users } from "lucide-react";

export function RegistrationCount({ eventId }: { eventId: number }) {
  const { data: registrations, isLoading } = useListEventRegistrations(eventId);

  if (isLoading) {
    return (
      <div className="flex items-center text-xs text-muted-foreground animate-pulse">
        <Users className="w-4 h-4 mr-1 opacity-50" />
        <span>...</span>
      </div>
    );
  }

  const count = registrations?.length || 0;

  return (
    <div className="flex items-center text-xs font-medium text-primary/80 bg-primary/5 px-2 py-1 rounded-md">
      <Users className="w-3.5 h-3.5 mr-1.5" />
      {count} {count === 1 ? 'Registered' : 'Registered'}
    </div>
  );
}
