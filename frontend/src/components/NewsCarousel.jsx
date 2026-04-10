import { motion } from "framer-motion";
import { CalendarDays, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";

export const NewsCarousel = ({ items }) => {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="relative px-12">
      <Carousel opts={{ align: "start", loop: true }} className="w-full" data-testid="news-carousel">
        <CarouselContent>
          {items.map((item) => (
            <CarouselItem key={item.id} className="md:basis-1/2 xl:basis-1/3">
              <Card className="h-full rounded-[1.75rem] border-slate-200 bg-white shadow-sm">
                <CardContent className="flex h-full flex-col p-6">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                    <span data-testid={`news-type-${item.id}`}>{item.type}</span>
                    <CalendarDays className="h-4 w-4" />
                  </div>
                  <h3 className="mt-6 font-heading text-2xl font-semibold text-slate-900" data-testid={`news-title-${item.id}`}>
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm font-medium text-[#1E3A8A]" data-testid={`news-date-${item.id}`}>
                    {item.date}
                  </p>
                  <p className="mt-4 flex-1 text-sm leading-7 text-slate-600" data-testid={`news-summary-${item.id}`}>
                    {item.summary}
                  </p>
                  <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-amber-700" data-testid={`news-link-${item.id}`}>
                    Ver detalle institucional
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>

        <CarouselPrevious className="left-0 border-slate-300 bg-white text-slate-700 hover:bg-slate-100" data-testid="news-carousel-previous" />
        <CarouselNext className="right-0 border-slate-300 bg-white text-slate-700 hover:bg-slate-100" data-testid="news-carousel-next" />
      </Carousel>
    </motion.div>
  );
};
