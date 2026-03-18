import { useState } from "react";
import { format } from "date-fns";
import { CalendarDays, MapPin, Clock, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import type { Event } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { RegistrationCount } from "./RegistrationCount";
import { RegistrationModal } from "./RegistrationModal";

interface EventCardProps {
  event: Event;
  index: number;
}

export function EventCard({ event, index }: EventCardProps) {
  const [isRegModalOpen, setIsRegModalOpen] = useState(false);

  // Deterministic gradient based on event ID
  const gradients = [
    "from-blue-500/20 to-indigo-500/20",
    "from-emerald-500/20 to-teal-500/20",
    "from-violet-500/20 to-purple-500/20",
    "from-cyan-500/20 to-blue-500/20",
  ];
  const gradient = gradients[event.id % gradients.length];
  
  // Parse date safely
  let formattedDate = event.date;
  try {
    // Handling "YYYY-MM-DD"
    const dateObj = new Date(event.date);
    formattedDate = format(dateObj, "MMM d, yyyy");
  } catch (e) {
    // fallback to original if parsing fails
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1, duration: 0.4, ease: "easeOut" }}
        className="group relative flex flex-col bg-card rounded-2xl border border-border overflow-hidden shadow-lg shadow-black/5 hover:shadow-xl hover:border-primary/20 transition-all duration-300"
      >
        <div className={`h-24 w-full bg-gradient-to-br ${gradient} border-b border-border/50 relative overflow-hidden`}>
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
          <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-primary shadow-sm uppercase tracking-wider">
            {event.department}
          </div>
        </div>

        <div className="flex flex-col flex-1 p-6">
          <h3 className="text-xl font-display font-bold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
            {event.title}
          </h3>
          
          <p className="text-muted-foreground text-sm mb-6 flex-1 line-clamp-3">
            {event.description}
          </p>

          <div className="space-y-2.5 mb-6">
            <div className="flex items-center text-sm text-foreground/80">
              <CalendarDays className="w-4 h-4 mr-2 text-primary/60" />
              <span className="font-medium">{formattedDate}</span>
            </div>
            <div className="flex items-center text-sm text-foreground/80">
              <Clock className="w-4 h-4 mr-2 text-primary/60" />
              <span>{event.time}</span>
            </div>
            <div className="flex items-center text-sm text-foreground/80">
              <MapPin className="w-4 h-4 mr-2 text-primary/60" />
              <span className="truncate">{event.venue}</span>
            </div>
          </div>

          <div className="flex items-center justify-between mt-auto pt-4 border-t border-border/60">
            <RegistrationCount eventId={event.id} />
            <Button 
              onClick={() => setIsRegModalOpen(true)}
              className="rounded-xl shadow-md shadow-primary/20 hover:shadow-lg hover:-translate-y-0.5 transition-all group-hover:bg-primary"
            >
              Register <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </div>
      </motion.div>

      <RegistrationModal 
        eventId={event.id} 
        eventTitle={event.title}
        isOpen={isRegModalOpen} 
        onClose={() => setIsRegModalOpen(false)} 
      />
    </>
  );
}
