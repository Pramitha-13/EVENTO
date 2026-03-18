import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { 
  Plus, Edit, Trash2, LogOut, ArrowLeft,
  Calendar, MapPin, Users
} from "lucide-react";
import { format } from "date-fns";
import { 
  useListEvents, 
  useDeleteEvent,
  getListEventsQueryKey,
  type Event
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

import { useAdminAuth } from "@/hooks/use-admin-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AdminEventModal } from "@/components/AdminEventModal";
import { AdminRegistrationsModal } from "@/components/AdminRegistrationsModal";

// Sub-component for the login screen
function AdminLoginScreen() {
  const [password, setPassword] = useState("");
  const { login } = useAdminAuth();
  const { toast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const success = login(password);
    if (!success) {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "Incorrect password. Please try again.",
      });
      setPassword("");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Decorative bg */}
      <div className="absolute top-0 w-full h-1/2 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none" />
      
      <Link href="/" className="absolute top-8 left-8 text-muted-foreground hover:text-primary flex items-center gap-2 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Site
      </Link>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-card border border-border shadow-2xl rounded-3xl p-8 z-10"
      >
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
          <ShieldCheck className="w-8 h-8 text-primary-foreground" />
        </div>
        <h1 className="text-3xl font-display font-bold text-center text-foreground mb-2">Admin Portal</h1>
        <p className="text-center text-muted-foreground mb-8">Enter your administrative password to continue.</p>
        
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <Input 
              type="password" 
              placeholder="Password..." 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="px-4 py-6 text-lg rounded-xl bg-background border-2 focus-visible:ring-primary/20"
              autoFocus
            />
          </div>
          <Button type="submit" className="w-full py-6 text-lg rounded-xl">
            Authenticate
          </Button>
        </form>
      </motion.div>
    </div>
  );
}

// Temporary import for icon missing above
import { ShieldCheck } from "lucide-react";

export default function Admin() {
  const { isAuthenticated, isChecking, logout } = useAdminAuth();
  const { data: events, isLoading } = useListEvents();
  const { mutate: deleteEvent } = useDeleteEvent();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  
  const [deleteConfirmEvent, setDeleteConfirmEvent] = useState<Event | null>(null);

  if (isChecking) return null;
  if (!isAuthenticated) return <AdminLoginScreen />;

  const handleEdit = (event: Event) => {
    setSelectedEvent(event);
    setIsEventModalOpen(true);
  };

  const handleCreateNew = () => {
    setSelectedEvent(null);
    setIsEventModalOpen(true);
  };

  const handleViewRegistrations = (event: Event) => {
    setSelectedEvent(event);
    setIsRegModalOpen(true);
  };

  const confirmDelete = () => {
    if (deleteConfirmEvent) {
      deleteEvent(
        { id: deleteConfirmEvent.id },
        {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: getListEventsQueryKey() });
            toast({ title: "Event deleted" });
            setDeleteConfirmEvent(null);
          },
          onError: () => {
            toast({ variant: "destructive", title: "Failed to delete" });
            setDeleteConfirmEvent(null);
          }
        }
      );
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-20">
      {/* Admin Header */}
      <header className="bg-primary text-primary-foreground py-6 px-4 sm:px-6 lg:px-8 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-display font-bold flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-accent" />
              CampusPulse Admin
            </h1>
            <p className="text-primary-foreground/80 text-sm mt-1">Manage university events and registrations</p>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="px-4 py-2 bg-primary-foreground/10 hover:bg-primary-foreground/20 rounded-lg text-sm font-medium transition-colors">
              View Public Site
            </Link>
            <Button variant="outline" size="sm" onClick={logout} className="bg-transparent border-white/20 hover:bg-white/10 text-white">
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Dashboard */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-display font-bold text-foreground">All Events</h2>
          <Button onClick={handleCreateNew} className="rounded-xl shadow-md">
            <Plus className="w-4 h-4 mr-2" /> Create Event
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-24 bg-card rounded-xl animate-pulse border border-border" />
            ))}
          </div>
        ) : events && events.length > 0 ? (
          <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/80 bg-muted/50">
                    <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">Event Details</th>
                    <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">Department</th>
                    <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider">Schedule & Venue</th>
                    <th className="px-6 py-4 text-sm font-semibold text-muted-foreground uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {events.map((event) => (
                    <tr key={event.id} className="hover:bg-muted/20 transition-colors group">
                      <td className="px-6 py-5">
                        <div className="font-semibold text-foreground text-lg mb-1">{event.title}</div>
                        <div className="text-muted-foreground text-sm line-clamp-1 max-w-md">{event.description}</div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground border border-secondary-foreground/10">
                          {event.department}
                        </span>
                      </td>
                      <td className="px-6 py-5 space-y-1">
                        <div className="flex items-center text-sm text-foreground/80">
                          <Calendar className="w-3.5 h-3.5 mr-2 text-primary/60" />
                          {event.date} • {event.time}
                        </div>
                        <div className="flex items-center text-sm text-foreground/80">
                          <MapPin className="w-3.5 h-3.5 mr-2 text-primary/60" />
                          {event.venue}
                        </div>
                      </td>
                      <td className="px-6 py-5 text-right space-x-2 whitespace-nowrap">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleViewRegistrations(event)}
                          className="bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 hover:text-blue-800"
                        >
                          <Users className="w-4 h-4 mr-1.5" /> Registrations
                        </Button>
                        <Button variant="outline" size="icon" onClick={() => handleEdit(event)}>
                          <Edit className="w-4 h-4 text-foreground/70" />
                        </Button>
                        <Button variant="outline" size="icon" onClick={() => setDeleteConfirmEvent(event)} className="hover:bg-destructive hover:text-destructive-foreground hover:border-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="text-center py-20 bg-card border border-dashed border-border rounded-2xl">
            <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-medium text-foreground mb-1">No Events Found</h3>
            <p className="text-muted-foreground mb-6">You haven't created any events yet.</p>
            <Button onClick={handleCreateNew}>Create Your First Event</Button>
          </div>
        )}
      </main>

      {/* Modals */}
      <AdminEventModal 
        event={selectedEvent} 
        isOpen={isEventModalOpen} 
        onClose={() => setIsEventModalOpen(false)} 
      />

      <AdminRegistrationsModal
        event={selectedEvent}
        isOpen={isRegModalOpen}
        onClose={() => setIsRegModalOpen(false)}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteConfirmEvent} onOpenChange={(open) => !open && setDeleteConfirmEvent(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Event?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete <span className="font-semibold text-foreground">{deleteConfirmEvent?.title}</span>? 
              This action cannot be undone and will permanently delete all associated registrations.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete Event
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
