
"use client";

import { useState, Fragment, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  generateItinerary,
  type ItineraryInput,
  type ItineraryOutput,
} from "@/ai/flows/itinerary-generation";
import {
  findHotels,
  type HotelBookingInput,
  type HotelBookingOutput,
} from "@/ai/flows/hotel-booking";
import {
  findGuides,
  type GuideBookingInput,
  type GuideBookingOutput,
} from "@/ai/flows/guide-booking";
import {
  getSafetyTips,
  type SafetyTipsOutput,
} from "@/ai/flows/safety-tips";
import {
  transportSuggestion,
  type TransportSuggestionInput,
  type TransportSuggestionOutput,
} from "@/ai/flows/transport-suggestion";
import {
  generatePlaceImage,
  type PlaceImageOutput,
} from "@/ai/flows/place-image-generation";
import {
  findPackageOffers,
  type PackageOffersInput,
  type PackageOffersOutput,
} from "@/ai/flows/package-offers";
import {
  getLocalEvents,
  type LocalEventsInput,
  type LocalEventsOutput,
} from "@/ai/flows/local-events";


import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  BedDouble,
  BookUser,
  Box,
  Bus,
  Calendar,
  Camera,
  Check,
  Clock,
  Heart,
  IndianRupee,
  Languages,
  Map,
  MapPin,
  PartyPopper,
  ShieldCheck,
  Star,
  ThumbsDown,
  ThumbsUp,
  UserCheck,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const itineraryFormSchema = z.object({
  source: z.string().min(2, "Please enter a valid source location."),
  location: z.string().min(2, "Please enter a valid destination."),
  budget: z.enum(["low", "medium", "high"]),
  interests: z.string().min(3, "Please tell us about your interests."),
  duration: z.string().min(1, "Please enter the trip duration."),
});

const transportFormSchema = z.object({
  startLocation: z.string().min(2, "Please enter a valid starting point."),
  endLocation: z.string().min(2, "Please enter a valid destination."),
  preferences: z.string().optional(),
});

const hotelFormSchema = z.object({
  location: z.string().min(2, "Please enter a valid city or area."),
  checkInDate: z.string().min(10, "Please enter a valid check-in date."),
  checkOutDate: z.string().min(10, "Please enter a valid check-out date."),
  guests: z.string().min(1, "Please specify the number of guests."),
});

const guideFormSchema = z.object({
  location: z.string().min(2, "Please enter a valid city or area."),
  languages: z.string().min(3, "Please specify at least one language."),
  date: z.string().min(10, "Please enter a valid date."),
});

const packageOffersFormSchema = z.object({
    location: z.string().min(2, "Please enter a valid destination."),
    duration: z.string().min(1, "Please enter the trip duration."),
    interests: z.string().min(3, "Please tell us about your interests."),
    budget: z.enum(["low", "medium", "high"]),
});

const localEventsFormSchema = z.object({
    location: z.string().min(2, "Please enter a valid city or area."),
    travelDates: z.string().min(3, "Please enter your travel dates."),
});


const ItinerarySkeleton = () => (
  <Card className="w-full">
    <CardHeader>
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </CardHeader>
    <CardContent className="space-y-4">
      <Skeleton className="h-60 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-4 w-full" />
    </CardContent>
  </Card>
);

const FormattedItinerary = React.memo(({ text }: { text: string }) => {
    const content = useMemo(() => {
      if (!text) return null;
  
      const lines = text.split('\n').filter(line => line.trim() !== '');
      
      const elements = [];
      let listItems: string[] = [];
  
      const flushList = () => {
        if (listItems.length > 0) {
          elements.push(
            <ul key={`list-${elements.length}`} className="list-disc pl-5 space-y-1 my-2">
              {listItems.map((item, itemIndex) => (
                <li key={itemIndex}>{item}</li>
              ))}
            </ul>
          );
          listItems = [];
        }
      };
  
      lines.forEach((line, index) => {
        const key = `line-${index}-${line.substring(0, 10)}`;
  
        if (line.startsWith('### ')) {
          flushList();
          elements.push(
            <h3 key={key} className="font-headline text-xl font-bold mt-4 mb-2 text-primary">
              {line.replace('### ', '')}
            </h3>
          );
        } else if (line.startsWith('**') && line.endsWith('**')) {
          flushList();
          elements.push(
            <p key={key} className="font-bold my-2">
              {line.replace(/\*\*/g, '')}
            </p>
          );
        } else if (line.startsWith('* ') || line.startsWith('- ')) {
          listItems.push(line.substring(2));
        } else {
          flushList();
          elements.push(
            <p key={key} className="my-2">
              {line}
            </p>
          );
        }
      });
  
      flushList(); // Flush any remaining list items
  
      return elements;
    }, [text]);
  
    return <div className="space-y-2 text-sm text-foreground">{content}</div>;
  });
  FormattedItinerary.displayName = 'FormattedItinerary';
  
  


interface PlaceImage {
  name: string;
  imageUrl: string;
}

export default function BharatNavigators() {
  const [itinerary, setItinerary] = useState<ItineraryOutput | null>(null);
  const [placeImages, setPlaceImages] = useState<PlaceImage[]>([]);
  const [safetyTips, setSafetyTips] = useState<SafetyTipsOutput | null>(null);
  const [transportSuggestions, setTransportSuggestions] =
    useState<TransportSuggestionOutput | null>(null);
  const [hotelSuggestions, setHotelSuggestions] =
    useState<HotelBookingOutput | null>(null);
  const [guideSuggestions, setGuideSuggestions] =
    useState<GuideBookingOutput | null>(null);
  const [packageOffers, setPackageOffers] = useState<PackageOffersOutput | null>(null);
  const [localEvents, setLocalEvents] = useState<LocalEventsOutput | null>(null);


  const [isLoading, setIsLoading] = useState(false);
  const [isTransportLoading, setIsTransportLoading] = useState(false);
  const [isHotelLoading, setIsHotelLoading] = useState(false);
  const [isGuideLoading, setIsGuideLoading] = useState(false);
  const [isPackageLoading, setIsPackageLoading] = useState(false);
  const [isEventsLoading, setIsEventsLoading] = useState(false);
  const [currentLocation, setCurrentLocation] = useState("");

  const { toast } = useToast();

  const itineraryForm = useForm<z.infer<typeof itineraryFormSchema>>({
    resolver: zodResolver(itineraryFormSchema),
    defaultValues: {
      source: "",
      location: "",
      budget: "medium",
      interests: "",
      duration: "",
    },
  });

  const transportForm = useForm<z.infer<typeof transportFormSchema>>({
    resolver: zodResolver(transportFormSchema),
    defaultValues: {
      startLocation: "",
      endLocation: "",
      preferences: "",
    },
  });

  const hotelForm = useForm<z.infer<typeof hotelFormSchema>>({
    resolver: zodResolver(hotelFormSchema),
    defaultValues: {
      location: "",
      checkInDate: "",
      checkOutDate: "",
      guests: "",
    },
  });

  const guideForm = useForm<z.infer<typeof guideFormSchema>>({
    resolver: zodResolver(guideFormSchema),
    defaultValues: {
      location: "",
      languages: "",
      date: "",
    },
  });

  const packageOffersForm = useForm<z.infer<typeof packageOffersFormSchema>>({
    resolver: zodResolver(packageOffersFormSchema),
    defaultValues: {
      location: "",
      duration: "",
      interests: "",
      budget: "medium",
    },
  });

  const localEventsForm = useForm<z.infer<typeof localEventsFormSchema>>({
    resolver: zodResolver(localEventsFormSchema),
    defaultValues: {
        location: "",
        travelDates: "",
    },
  });

  async function onItinerarySubmit(
    values: z.infer<typeof itineraryFormSchema>
  ) {
    setIsLoading(true);
    setItinerary(null);
    setPlaceImages([]);
    setSafetyTips(null);
    setHotelSuggestions(null);
    setGuideSuggestions(null);
    setPackageOffers(null);
    setLocalEvents(null);
    setCurrentLocation(values.location);
    hotelForm.setValue("location", values.location);
    guideForm.setValue("location", values.location);
    packageOffersForm.setValue("location", values.location);
    packageOffersForm.setValue("duration", values.duration);
    packageOffersForm.setValue("interests", values.interests);
    packageOffersForm.setValue("budget", values.budget);
    localEventsForm.setValue("location", values.location);
    localEventsForm.setValue("travelDates", values.duration);


    try {
      const [itineraryResult, safetyTipsResult] = await Promise.all([
        generateItinerary(values),
        getSafetyTips({ location: values.location }),
      ]);
      setItinerary(itineraryResult);
      setSafetyTips(safetyTipsResult);

      if (itineraryResult.places && itineraryResult.places.length > 0) {
        const imagePromises = itineraryResult.places.map(place => 
          generatePlaceImage({ place }).then(res => ({ name: place, imageUrl: res.imageUrl }))
        );
        
        const results = await Promise.allSettled(imagePromises);
        
        const successfulImages = results
          .filter(result => result.status === 'fulfilled')
          .map(result => (result as PromiseFulfilledResult<PlaceImage>).value);
        
        setPlaceImages(successfulImages);

        const failedCount = results.length - successfulImages.length;
        if (failedCount > 0) {
          toast({
              variant: "destructive",
              title: "Could not generate all images.",
              description: `The image generation quota may have been exceeded. ${successfulImages.length} of ${results.length} images were loaded.`,
          });
        }
      }

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "We couldn't generate your itinerary. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function onTransportSubmit(
    values: z.infer<typeof transportFormSchema>
  ) {
    setIsTransportLoading(true);
    setTransportSuggestions(null);
    try {
      const result = await transportSuggestion(values);
      setTransportSuggestions(result);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description:
          "We couldn't find transport options. Please try again.",
      });
    } finally {
      setIsTransportLoading(false);
    }
  }

  async function onHotelSubmit(values: z.infer<typeof hotelFormSchema>) {
    setIsHotelLoading(true);
    setHotelSuggestions(null);
    try {
      const result = await findHotels(values);
      setHotelSuggestions(result);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "We couldn't find hotels. Please try again.",
      });
    } finally {
      setIsHotelLoading(false);
    }
  }

  async function onGuideSubmit(values: z.infer<typeof guideFormSchema>) {
    setIsGuideLoading(true);
    setGuideSuggestions(null);
    try {
      const result = await findGuides(values);
      setGuideSuggestions(result);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "We couldn't find guides. Please try again.",
      });
    } finally {
      setIsGuideLoading(false);
    }
  }
  
  async function onPackageOffersSubmit(values: z.infer<typeof packageOffersFormSchema>) {
    setIsPackageLoading(true);
    setPackageOffers(null);
    try {
      const result = await findPackageOffers(values);
      setPackageOffers(result);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "We couldn't find package offers. Please try again.",
      });
    } finally {
      setIsPackageLoading(false);
    }
  }

  async function onLocalEventsSubmit(values: z.infer<typeof localEventsFormSchema>) {
    setIsEventsLoading(true);
    setLocalEvents(null);
    try {
        const result = await getLocalEvents(values);
        setLocalEvents(result);
    } catch (error) {
        toast({
            variant: "destructive",
            title: "Oh no! Something went wrong.",
            description: "We couldn't find local events. Please try again.",
        });
    } finally {
        setIsEventsLoading(false);
    }
  }

  const handleViewMap = () => {
    if (!itinerary) return;

    let url = `https://www.google.com/maps/dir/`;
    const waypoints = [...itinerary.places];

    if (hotelSuggestions?.hotels) {
        hotelSuggestions.hotels.forEach(hotel => {
            waypoints.push(`${hotel.name}, ${currentLocation}`);
        });
    }

    url += waypoints.map(wp => encodeURIComponent(wp)).join('/');

    window.open(url, '_blank');
  };

  return (
    <div className="container mx-auto p-4 md:p-6 lg:p-8" suppressHydrationWarning>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline text-2xl">
                Plan Your Dream Trip
              </CardTitle>
              <CardDescription>
                Tell us your preferences and we'll craft the perfect Indian
                getaway for you.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...itineraryForm}>
                <form
                  onSubmit={itineraryForm.handleSubmit(onItinerarySubmit)}
                  className="space-y-4"
                >
                  <FormField
                    control={itineraryForm.control}
                    name="source"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <MapPin className="inline-block mr-2 h-4 w-4" />
                          Source
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Mumbai, Maharashtra" {...field} suppressHydrationWarning />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={itineraryForm.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <MapPin className="inline-block mr-2 h-4 w-4" />
                          Destination
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Jaipur, Rajasthan" {...field} suppressHydrationWarning />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={itineraryForm.control}
                    name="budget"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <IndianRupee className="inline-block mr-2 h-4 w-4" />
                          Budget
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger suppressHydrationWarning>
                              <SelectValue placeholder="Select your budget" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Budget-friendly</SelectItem>
                            <SelectItem value="medium">Mid-range</SelectItem>
                            <SelectItem value="high">Luxury</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={itineraryForm.control}
                    name="interests"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Heart className="inline-block mr-2 h-4 w-4" />
                          Interests
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., History, food, nature"
                            {...field}
                            suppressHydrationWarning
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={itineraryForm.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          <Clock className="inline-block mr-2 h-4 w-4" />
                          Duration
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 7 days" {...field} suppressHydrationWarning />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                    disabled={isLoading}
                    suppressHydrationWarning
                  >
                    {isLoading ? "Generating..." : "Create My Itinerary"}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="transport">
              <Card className="shadow-lg">
                <AccordionTrigger className="p-6" suppressHydrationWarning>
                  <CardHeader className="p-0">
                    <CardTitle className="font-headline text-2xl text-left">
                      Local Transport
                    </CardTitle>
                    <CardDescription className="text-left">
                      Find the best way to get around the city.
                    </CardDescription>
                  </CardHeader>
                </AccordionTrigger>
                <AccordionContent className="p-6 pt-0">
                  <CardContent className="p-0">
                    <Form {...transportForm}>
                      <form
                        onSubmit={transportForm.handleSubmit(onTransportSubmit)}
                        className="space-y-4"
                      >
                        <FormField
                          control={transportForm.control}
                          name="startLocation"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Starting Point</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., Hawa Mahal"
                                  {...field}
                                  suppressHydrationWarning
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={transportForm.control}
                          name="endLocation"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Destination</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., Amer Fort"
                                  {...field}
                                  suppressHydrationWarning
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={transportForm.control}
                          name="preferences"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Preferences (optional)</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., Cheapest, fastest"
                                  {...field}
                                  suppressHydrationWarning
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button
                          type="submit"
                          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                          disabled={isTransportLoading}
                          suppressHydrationWarning
                        >
                          {isTransportLoading
                            ? "Searching..."
                            : "Find Transport"}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                  {transportSuggestions && (
                    <CardFooter className="flex-col items-start gap-4 pt-4 px-0 pb-0">
                      {transportSuggestions.suggestions.map(
                        (suggestion, index) => (
                          <div
                            key={index}
                            className="flex gap-4 p-2 rounded-md bg-secondary/50 w-full"
                          >
                            <Bus className="h-6 w-6 text-accent mt-1" />
                            <div>
                              <p className="font-bold">{suggestion.mode}</p>
                              <p className="text-sm text-muted-foreground">
                                {suggestion.details}
                              </p>
                            </div>
                          </div>
                        )
                      )}
                    </CardFooter>
                  )}
                </AccordionContent>
              </Card>
            </AccordionItem>
            <AccordionItem value="hotels">
              <Card className="shadow-lg">
                <AccordionTrigger className="p-6" suppressHydrationWarning>
                  <CardHeader className="p-0">
                    <CardTitle className="font-headline text-2xl text-left">
                      Hotel Booking
                    </CardTitle>
                    <CardDescription className="text-left">
                      Find and book hotels for your trip.
                    </CardDescription>
                  </CardHeader>
                </AccordionTrigger>
                <AccordionContent className="p-6 pt-0">
                  <CardContent className="p-0">
                    <Form {...hotelForm}>
                      <form
                        onSubmit={hotelForm.handleSubmit(onHotelSubmit)}
                        className="space-y-4"
                      >
                        <FormField
                          control={hotelForm.control}
                          name="location"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <MapPin className="inline-block mr-2 h-4 w-4" />
                                City / Area
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., Jaipur"
                                  {...field}
                                  suppressHydrationWarning
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={hotelForm.control}
                          name="checkInDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <Calendar className="inline-block mr-2 h-4 w-4" />
                                Check-in Date
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="date"
                                  placeholder="YYYY-MM-DD"
                                  {...field}
                                  suppressHydrationWarning
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={hotelForm.control}
                          name="checkOutDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <Calendar className="inline-block mr-2 h-4 w-4" />
                                Check-out Date
                              </FormLabel>
                              <FormControl>
                                <Input
                                  type="date"
                                  placeholder="YYYY-MM-DD"
                                  {...field}
                                  suppressHydrationWarning
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={hotelForm.control}
                          name="guests"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <Users className="inline-block mr-2 h-4 w-4" />
                                Guests
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., 2 adults, 1 child"
                                  {...field}
                                  suppressHydrationWarning
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button
                          type="submit"
                          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                          disabled={isHotelLoading}
                          suppressHydrationWarning
                        >
                          {isHotelLoading ? "Searching..." : "Find Hotels"}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                  {hotelSuggestions && (
                    <CardFooter className="flex-col items-start gap-4 pt-4 px-0 pb-0">
                      {hotelSuggestions.hotels.map((hotel, index) => (
                        <div key={index} className="flex flex-col gap-2 p-3 rounded-md bg-secondary/50 w-full">
                           <div className="flex items-center gap-4">
                              <BedDouble className="h-8 w-8 text-accent" />
                              <div className="flex-1">
                                <h4 className="font-bold">{hotel.name}</h4>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" /> 
                                  <span>{hotel.rating}</span>
                                </div>
                              </div>
                           </div>
                           <div className="flex justify-between items-center w-full">
                              <p className="font-bold text-lg">{hotel.price}<span className="text-sm font-normal">/night</span></p>
                              <Button asChild size="sm">
                                <Link href={hotel.bookingUrl} target="_blank">Book Now</Link>
                              </Button>
                           </div>
                        </div>
                      ))}
                    </CardFooter>
                  )}
                </AccordionContent>
              </Card>
            </AccordionItem>
            <AccordionItem value="guides">
              <Card className="shadow-lg">
                <AccordionTrigger className="p-6" suppressHydrationWarning>
                  <CardHeader className="p-0">
                    <CardTitle className="font-headline text-2xl text-left">
                      Find a Local Guide
                    </CardTitle>
                    <CardDescription className="text-left">
                      Connect with verified, multilingual guides.
                    </CardDescription>
                  </CardHeader>
                </AccordionTrigger>
                <AccordionContent className="p-6 pt-0">
                  <CardContent className="p-0">
                    <Form {...guideForm}>
                      <form
                        onSubmit={guideForm.handleSubmit(onGuideSubmit)}
                        className="space-y-4"
                      >
                        <FormField
                          control={guideForm.control}
                          name="location"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <MapPin className="inline-block mr-2 h-4 w-4" />
                                City / Area
                              </FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., Agra" {...field} suppressHydrationWarning />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={guideForm.control}
                          name="languages"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <Languages className="inline-block mr-2 h-4 w-4" />
                                Preferred Languages
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., English, French"
                                  {...field}
                                  suppressHydrationWarning
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={guideForm.control}
                          name="date"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <Calendar className="inline-block mr-2 h-4 w-4" />
                                Date
                              </FormLabel>
                              <FormControl>
                                <Input type="date" {...field} suppressHydrationWarning />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button
                          type="submit"
                          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                          disabled={isGuideLoading}
                          suppressHydrationWarning
                        >
                          {isGuideLoading ? "Searching..." : "Find Guides"}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                  {guideSuggestions && (
                    <CardFooter className="flex-col items-start gap-4 pt-4 px-0 pb-0">
                      {guideSuggestions.guides.map((guide, index) => (
                        <div key={index} className="flex flex-col gap-2 p-3 rounded-md bg-secondary/50 w-full">
                           <div className="flex items-center gap-4">
                              <UserCheck className="h-8 w-8 text-accent" />
                              <div className="flex-1">
                                <h4 className="font-bold">{guide.name}</h4>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                                  <span>{guide.rating}</span>
                                </div>
                              </div>
                           </div>
                           <div className="text-sm text-muted-foreground">
                            Languages: {guide.languages.join(', ')}
                           </div>
                           <div className="flex justify-end items-center w-full">
                              <Button asChild size="sm">
                                <Link href={guide.contactUrl} target="_blank">Contact Guide</Link>
                              </Button>
                           </div>
                        </div>
                      ))}
                    </CardFooter>
                  )}
                </AccordionContent>
              </Card>
            </AccordionItem>
            <AccordionItem value="packages">
              <Card className="shadow-lg">
                <AccordionTrigger className="p-6" suppressHydrationWarning>
                  <CardHeader className="p-0">
                    <CardTitle className="font-headline text-2xl text-left">
                      Package Offers
                    </CardTitle>
                    <CardDescription className="text-left">
                      Discover curated travel packages.
                    </CardDescription>
                  </CardHeader>
                </AccordionTrigger>
                <AccordionContent className="p-6 pt-0">
                  <CardContent className="p-0">
                    <Form {...packageOffersForm}>
                      <form
                        onSubmit={packageOffersForm.handleSubmit(onPackageOffersSubmit)}
                        className="space-y-4"
                      >
                        <FormField
                          control={packageOffersForm.control}
                          name="location"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <MapPin className="inline-block mr-2 h-4 w-4" />
                                Destination
                              </FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., Kerala" {...field} suppressHydrationWarning />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={packageOffersForm.control}
                          name="duration"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <Clock className="inline-block mr-2 h-4 w-4" />
                                Duration
                              </FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., 5 days" {...field} suppressHydrationWarning />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={packageOffersForm.control}
                          name="interests"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <Heart className="inline-block mr-2 h-4 w-4" />
                                Interests
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., Backwaters, beaches"
                                  {...field}
                                  suppressHydrationWarning
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                            control={packageOffersForm.control}
                            name="budget"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>
                                <IndianRupee className="inline-block mr-2 h-4 w-4" />
                                Budget
                                </FormLabel>
                                <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                >
                                <FormControl>
                                    <SelectTrigger suppressHydrationWarning>
                                    <SelectValue placeholder="Select your budget" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="low">Budget-friendly</SelectItem>
                                    <SelectItem value="medium">Mid-range</SelectItem>
                                    <SelectItem value="high">Luxury</SelectItem>
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <Button
                          type="submit"
                          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                          disabled={isPackageLoading}
                          suppressHydrationWarning
                        >
                          {isPackageLoading ? "Searching..." : "Find Packages"}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                  {packageOffers && (
                    <CardFooter className="flex-col items-start gap-4 pt-4 px-0 pb-0">
                      {packageOffers.packages.map((pkg, index) => (
                        <div key={index} className="flex flex-col gap-3 p-3 rounded-md bg-secondary/50 w-full">
                           <div className="flex items-start gap-4">
                              <Box className="h-8 w-8 text-accent shrink-0" />
                              <div className="flex-1">
                                <h4 className="font-bold">{pkg.name}</h4>
                                <p className="text-sm text-muted-foreground">{pkg.description}</p>
                              </div>
                           </div>
                           <div className="text-sm text-muted-foreground space-y-1">
                                <p className="font-semibold text-foreground/80">Includes:</p>
                                <ul className="flex flex-wrap gap-x-4 gap-y-1">
                                    {pkg.includes.map((item, i) => (
                                        <li key={i} className="flex items-center gap-1.5">
                                            <Check className="h-4 w-4 text-green-500"/>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                           </div>
                           <div className="flex justify-between items-center w-full mt-2">
                              <p className="font-bold text-lg">{pkg.price}</p>
                              <Button asChild size="sm">
                                <Link href={pkg.bookingUrl} target="_blank">View Details</Link>
                              </Button>
                           </div>
                        </div>
                      ))}
                    </CardFooter>
                  )}
                </AccordionContent>
              </Card>
            </AccordionItem>
            <AccordionItem value="events">
              <Card className="shadow-lg">
                <AccordionTrigger className="p-6" suppressHydrationWarning>
                  <CardHeader className="p-0">
                    <CardTitle className="font-headline text-2xl text-left">
                      Local Events & Festivals
                    </CardTitle>
                    <CardDescription className="text-left">
                      Discover cultural events during your trip.
                    </CardDescription>
                  </CardHeader>
                </AccordionTrigger>
                <AccordionContent className="p-6 pt-0">
                  <CardContent className="p-0">
                    <Form {...localEventsForm}>
                      <form
                        onSubmit={localEventsForm.handleSubmit(onLocalEventsSubmit)}
                        className="space-y-4"
                      >
                        <FormField
                          control={localEventsForm.control}
                          name="location"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <MapPin className="inline-block mr-2 h-4 w-4" />
                                City / Area
                              </FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., Goa" {...field} suppressHydrationWarning />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={localEventsForm.control}
                          name="travelDates"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>
                                <Calendar className="inline-block mr-2 h-4 w-4" />
                                Travel Dates
                              </FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., December 2024"
                                  {...field}
                                  suppressHydrationWarning
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button
                          type="submit"
                          className="w-full bg-accent hover:bg-accent/90 text-accent-foreground"
                          disabled={isEventsLoading}
                          suppressHydrationWarning
                        >
                          {isEventsLoading ? "Searching..." : "Find Events"}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                  {localEvents && (
                    <CardFooter className="flex-col items-start gap-4 pt-4 px-0 pb-0">
                      {localEvents.events.map((event, index) => (
                        <div key={index} className="flex flex-col gap-3 p-3 rounded-md bg-secondary/50 w-full">
                           <div className="flex items-start gap-4">
                              <PartyPopper className="h-8 w-8 text-accent shrink-0" />
                              <div className="flex-1">
                                <h4 className="font-bold">{event.name}</h4>
                                <p className="text-sm font-semibold text-muted-foreground">{event.date}</p>
                                <p className="text-sm mt-2">{event.description}</p>
                              </div>
                           </div>
                           <div className="grid grid-cols-2 gap-4 text-sm mt-2">
                              <div>
                                <h5 className="font-semibold flex items-center gap-2 mb-1"><ThumbsUp className="h-4 w-4 text-green-500"/>Do's</h5>
                                <ul className="list-disc pl-5 space-y-1">
                                  {event.dosAndDonts.dos.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                              </div>
                              <div>
                                <h5 className="font-semibold flex items-center gap-2 mb-1"><ThumbsDown className="h-4 w-4 text-red-500"/>Don'ts</h5>
                                <ul className="list-disc pl-5 space-y-1">
                                  {event.dosAndDonts.donts.map((item, i) => <li key={i}>{item}</li>)}
                                </ul>
                              </div>
                           </div>
                        </div>
                      ))}
                    </CardFooter>
                  )}
                </AccordionContent>
              </Card>
            </AccordionItem>
          </Accordion>
        </div>

        <div className="lg:col-span-2 space-y-8">
          {isLoading && <ItinerarySkeleton />}
          {itinerary && (
            <Card className="shadow-lg animate-in fade-in-50 duration-500">
              <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="font-headline text-3xl text-primary">
                        Your Personalized Itinerary for {currentLocation}
                        </CardTitle>
                        <CardDescription>
                        An AI-crafted journey based on your preferences.
                        </CardDescription>
                    </div>
                    <Button onClick={handleViewMap} variant="outline" className="ml-4 shrink-0">
                        <Map className="mr-2 h-4 w-4" />
                        View Map
                    </Button>
                </div>
              </CardHeader>
              <CardContent>
                {placeImages.length > 0 ? (
                  <Carousel className="w-full mb-6 shadow-md rounded-lg">
                    <CarouselContent>
                      {placeImages.map((image, index) => (
                        <CarouselItem key={index}>
                          <div className="relative aspect-video">
                            <Image
                              src={image.imageUrl}
                              alt={`Image of ${image.name}`}
                              fill
                              className="object-cover rounded-lg"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                            <div className="absolute bottom-4 left-4 text-white">
                                <h3 className="font-bold text-lg">{image.name}</h3>
                            </div>
                          </div>
                        </CarouselItem>
                      ))}
                    </CarouselContent>
                    <CarouselPrevious className="left-4" />
                    <CarouselNext className="right-4" />
                  </Carousel>
                ) : !isLoading && (
                  <div className="relative aspect-video">
                    <Image
                      src="https://placehold.co/800x450.png?text=Incredible+India"
                      alt="Placeholder image for an Indian travel destination"
                      data-ai-hint="India travel"
                      fill
                      className="object-cover rounded-lg mb-6 shadow-md"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-lg" />
                  </div>
                )}
                <FormattedItinerary text={itinerary.itinerary} />
              </CardContent>
            </Card>
          )}

          {safetyTips && (
            <Card className="shadow-lg animate-in fade-in-50 duration-500 delay-100">
              <CardHeader>
                <CardTitle className="font-headline text-2xl flex items-center gap-2">
                  <ShieldCheck className="h-6 w-6 text-accent" />
                  Safety Tips for {currentLocation}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 list-disc pl-5 text-sm">
                  {safetyTips.safetyTips.map((tip, index) => (
                    <li key={index}>{tip}</li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {(isLoading || itinerary) && (
            <Card className="shadow-lg animate-in fade-in-50 duration-500 delay-200">
              <CardHeader>
                <CardTitle className="font-headline text-2xl flex items-center gap-2">
                  <BookUser className="h-6 w-6 text-accent" />
                  Cultural Insights
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <p>
                  <strong>Greetings:</strong> A friendly "Namaste" with palms
                  pressed together is a respectful greeting.
                </p>
                <p>
                  <strong>Attire:</strong> When visiting religious sites, dress
                  modestly by covering shoulders and knees. Some places may
                  require you to cover your head.
                </p>
                <p>
                  <strong>Dining:</strong> It's customary to wash hands before
                  eating. In many traditional settings, the right hand is used
                  for eating, especially with bread like naan or roti.
                </p>
                <p>
                  <strong>Hospitality:</strong> Indian culture places a high
                  value on hospitality. Don't be surprised if you're invited
                  for tea or a meal by locals!
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

    