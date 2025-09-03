import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ChevronLeft, ChevronRight, CheckCircle, X, Minus, Heart, Clock } from "lucide-react";
import { useCommunityContext } from "@/hooks/use-community-context";

// Import discipline background images
import bibleReadingBg from "@assets/generated_images/Bible_reading_morning_scene_d2bf7d9e.png";
import fastingBg from "@assets/generated_images/Peaceful_fasting_scene_683aea64.png";
import morningIntimacyBg from "@assets/generated_images/Morning_intimacy_sunrise_7b14337f.png";
import midnightPrayerBg from "@assets/generated_images/Midnight_prayer_scene_f752217f.png";
import meditationBg from "@assets/generated_images/Meditation_zen_space_556a833f.png";

interface DisciplineCarouselProps {
  mode: "checkin" | "progress";
  month: number;
  year: number;
  userId: string;
  canEdit: boolean;
  dailyLog?: any;
  onStatusUpdate?: () => void;
}

const dailyDisciplines = [
  { 
    key: "bibleReading", 
    label: "Bible Reading", 
    icon: "📖",
    background: bibleReadingBg,
    color: "from-amber-600/80 to-orange-700/80"
  },
  { 
    key: "fasting", 
    label: "Fasting", 
    icon: "⏰",
    background: fastingBg,
    color: "from-blue-600/80 to-cyan-700/80"
  },
  { 
    key: "morningIntimacy", 
    label: "Morning Intimacy", 
    icon: "🌅",
    background: morningIntimacyBg,
    color: "from-pink-600/80 to-rose-700/80"
  },
  { 
    key: "midnightPrayer", 
    label: "Midnight Prayer", 
    icon: "🌙",
    background: midnightPrayerBg,
    color: "from-purple-600/80 to-indigo-700/80"
  },
  { 
    key: "meditation", 
    label: "Meditation", 
    icon: "🧘",
    background: meditationBg,
    color: "from-green-600/80 to-emerald-700/80"
  },
];

const statusOptions = [
  { value: "Yes", label: "Yes", color: "bg-green-500", icon: CheckCircle },
  { value: "Partially", label: "Partial", color: "bg-yellow-500", icon: Minus },
  { value: "No", label: "No", color: "bg-red-500", icon: X },
  { value: "Sick", label: "Sick", color: "bg-blue-500", icon: Heart },
  { value: "FeelingTired", label: "Tired", color: "bg-purple-500", icon: Clock },
];

export default function DisciplineCarousel({ 
  mode, 
  month, 
  year, 
  userId, 
  canEdit, 
  dailyLog,
  onStatusUpdate 
}: DisciplineCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const { currentCommunity } = useCommunityContext();

  const currentDiscipline = dailyDisciplines[currentIndex];
  const today = new Date();
  const todayDate = today.getDate();
  const isCurrentMonth = month === today.getMonth() + 1 && year === today.getFullYear();

  // Update day status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ discipline, day, status }: { discipline: string; day: number; status: string }) => {
      const currentDayStatus = dailyLog?.dayStatus || {};
      const disciplineStatus = currentDayStatus[discipline] || {};
      
      if (!currentCommunity?.id) throw new Error("No community selected");
      
      const updatedLog = {
        communityId: currentCommunity.id,
        month,
        year,
        entries: dailyLog?.entries || {},
        dayStatus: {
          ...currentDayStatus,
          [discipline]: {
            ...disciplineStatus,
            [day]: status
          }
        }
      };

      const res = await apiRequest("POST", `/api/communities/${currentCommunity.id}/daily-log`, updatedLog);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communities", currentCommunity?.id, "daily-log", month, year, userId] });
      if (onStatusUpdate) onStatusUpdate();
      
      // Auto-advance to next discipline after update (for check-in mode)
      if (mode === "checkin" && currentIndex < dailyDisciplines.length - 1) {
        setTimeout(() => nextDiscipline(), 500);
      }
    },
  });

  const getDayStatus = (discipline: string, day: number) => {
    if (!dailyLog?.dayStatus) return "Blank";
    const disciplineStatus = dailyLog.dayStatus[discipline];
    if (!disciplineStatus) return "Blank";
    return disciplineStatus[day] || "Blank";
  };

  const getStatusColor = (status: string) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option?.color || "bg-gray-200";
  };

  const nextDiscipline = () => {
    if (isAnimating || currentIndex >= dailyDisciplines.length - 1) return;
    setIsAnimating(true);
    setCurrentIndex(prev => prev + 1);
    setTimeout(() => setIsAnimating(false), 300);
  };

  const prevDiscipline = () => {
    if (isAnimating || currentIndex <= 0) return;
    setIsAnimating(true);
    setCurrentIndex(prev => prev - 1);
    setTimeout(() => setIsAnimating(false), 300);
  };

  const goToDiscipline = (index: number) => {
    if (isAnimating || index === currentIndex) return;
    setIsAnimating(true);
    setCurrentIndex(index);
    setTimeout(() => setIsAnimating(false), 300);
  };

  // Touch/swipe handling
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      nextDiscipline();
    } else if (isRightSwipe) {
      prevDiscipline();
    }
  };

  const getTodayStatus = () => {
    return getDayStatus(currentDiscipline.key, todayDate);
  };

  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month, 0).getDate();
  };

  const getFirstDayOfMonth = () => {
    return new Date(year, month - 1, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(month, year);

  return (
    <div className="space-y-4">
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div 
            className="relative h-64 overflow-hidden"
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
          {/* Background Image */}
          <div 
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-300"
            style={{ backgroundImage: `url(${currentDiscipline.background})` }}
          />
          
          {/* Gradient Overlay */}
          <div className={`absolute inset-0 bg-gradient-to-br ${currentDiscipline.color}`} />
          
          {/* Content Overlay */}
          <div className="relative h-full flex flex-col justify-between p-6 text-white">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{currentDiscipline.icon}</span>
                <h3 className="text-xl font-bold">{currentDiscipline.label}</h3>
              </div>
              
              {mode === "progress" && (
                <div className="text-right">
                  <div className="text-xs opacity-80">Today's Status</div>
                  <div className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(getTodayStatus())} text-white`}>
                    {getTodayStatus()}
                  </div>
                </div>
              )}
            </div>

            {/* Date and Status for Check-in Mode */}
            {mode === "checkin" && isCurrentMonth && (
              <div className="text-center space-y-4">
                <div className="text-lg font-medium opacity-90">
                  {today.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
                
                {canEdit && (
                  <div className="flex gap-2 justify-center flex-wrap">
                    {statusOptions.map((option) => (
                      <Button
                        key={option.value}
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          updateStatusMutation.mutate({
                            discipline: currentDiscipline.key,
                            day: todayDate,
                            status: option.value
                          });
                        }}
                        disabled={updateStatusMutation.isPending}
                        className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white border-white/30"
                        data-testid={`carousel-status-${option.value.toLowerCase()}`}
                      >
                        <div className={`w-3 h-3 rounded-full ${option.color}`}></div>
                        {option.label}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Progress Mode - Show Monthly Stats */}
            {mode === "progress" && (
              <div className="text-center">
                <div className="text-sm opacity-80 mb-1">This Month</div>
                <div className="text-2xl font-bold">
                  {/* Calculate completion percentage for current discipline */}
                  {(() => {
                    const daysInMonth = new Date(year, month, 0).getDate();
                    const completedDays = Array.from({ length: daysInMonth }, (_, i) => i + 1)
                      .filter(day => ["Yes", "Partially"].includes(getDayStatus(currentDiscipline.key, day)))
                      .length;
                    const percentage = Math.round((completedDays / daysInMonth) * 100);
                    return `${percentage}%`;
                  })()}
                </div>
                <div className="text-xs opacity-80">completed</div>
              </div>
            )}

            {/* Navigation Arrows */}
            <div className="absolute left-2 top-1/2 transform -translate-y-1/2">
              <Button
                variant="ghost"
                size="sm"
                onClick={prevDiscipline}
                disabled={currentIndex === 0 || isAnimating}
                className="text-white hover:bg-white/20 p-2"
                data-testid="prev-discipline"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
              <Button
                variant="ghost"
                size="sm"
                onClick={nextDiscipline}
                disabled={currentIndex === dailyDisciplines.length - 1 || isAnimating}
                className="text-white hover:bg-white/20 p-2"
                data-testid="next-discipline"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>

          {/* Carousel Dots */}
          <div className="flex justify-center items-center gap-2 py-4 bg-muted/50">
            {dailyDisciplines.map((_, index) => (
              <button
                key={index}
                onClick={() => goToDiscipline(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentIndex ? 'bg-primary' : 'bg-muted-foreground/40'
                }`}
                data-testid={`carousel-dot-${index}`}
              />
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Calendar View for Progress Mode */}
      {mode === "progress" && (
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-7 gap-1">
              {/* Day headers */}
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                <div key={index} className="text-center text-xs font-medium p-2 text-muted-foreground">
                  {day}
                </div>
              ))}
              
              {/* Empty cells for proper calendar alignment */}
              {Array.from({ length: getFirstDayOfMonth() }, (_, i) => (
                <div key={`empty-${i}`} className="aspect-square"></div>
              ))}
              
              {/* Calendar days */}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                const status = getDayStatus(currentDiscipline.key, day);
                const isToday = day === todayDate && isCurrentMonth;
                
                return (
                  <div key={day} className="aspect-square">
                    {canEdit ? (
                      <Popover>
                        <PopoverTrigger asChild>
                          <button
                            className={`w-full h-full rounded text-xs font-bold text-white transition-all ${
                              status === "Blank" ? "bg-gray-200 text-gray-400" : 
                              status === "Yes" ? "bg-green-500" :
                              status === "Partially" ? "bg-yellow-500" :
                              status === "No" ? "bg-red-500" :
                              status === "Sick" ? "bg-blue-500" :
                              status === "FeelingTired" ? "bg-purple-500" : "bg-gray-200 text-gray-400"
                            } hover:scale-105 active:scale-95 cursor-pointer ${
                              isToday ? 'ring-2 ring-primary ring-offset-1' : ''
                            } flex items-center justify-center`}
                            title={`${currentDiscipline.label} - Day ${day}: ${status}`}
                            data-testid={`calendar-day-${day}`}
                          >
                            {day}
                          </button>
                        </PopoverTrigger>
                        <PopoverContent className="w-60 p-2" align="center">
                          <div className="text-sm font-medium mb-3 text-center">
                            {currentDiscipline.label} - Day {day}
                          </div>
                          <div className="grid grid-cols-1 gap-2">
                            {statusOptions.map((option) => {
                              const IconComponent = option.icon;
                              return (
                                <Button
                                  key={option.value}
                                  variant="outline"
                                  size="sm"
                                  className={`${option.color} hover:opacity-80 text-white border-0 justify-start space-x-2 h-10 transition-all hover:shadow-md`}
                                  onClick={() => {
                                    updateStatusMutation.mutate({
                                      discipline: currentDiscipline.key,
                                      day: day,
                                      status: option.value
                                    });
                                  }}
                                  data-testid={`status-${option.value}-${currentDiscipline.key}-${day}`}
                                >
                                  <IconComponent className="w-4 h-4" />
                                  <span>{option.label}</span>
                                  {status === option.value && (
                                    <span className="ml-auto text-xs opacity-80">✓</span>
                                  )}
                                </Button>
                              );
                            })}
                          </div>
                        </PopoverContent>
                      </Popover>
                    ) : (
                      <button
                        className={`w-full h-full rounded text-xs font-bold text-white transition-all ${
                          status === "Blank" ? "bg-gray-200 text-gray-400" : 
                          status === "Yes" ? "bg-green-500" :
                          status === "Partially" ? "bg-yellow-500" :
                          status === "No" ? "bg-red-500" :
                          status === "Sick" ? "bg-blue-500" :
                          status === "FeelingTired" ? "bg-purple-500" : "bg-gray-200 text-gray-400"
                        } cursor-default ${isToday ? 'ring-2 ring-primary ring-offset-1' : ''} flex items-center justify-center`}
                        disabled
                        title={`${currentDiscipline.label} - Day ${day}: ${status}`}
                        data-testid={`calendar-day-${day}`}
                      >
                        {day}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
            
            {canEdit && (
              <div className="mt-4 text-center text-xs text-muted-foreground">
                Tap any day to choose: Yes, Partial, No, Sick, or Tired
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}