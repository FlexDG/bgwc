import { cn } from "@/lib/cn";
import type { Service } from "@/lib/schemas";

type ServiceTimesProps = { services: Service[]; className?: string };

/** The compact list of Sunday times: hero card, footer, visit page and error pages. */
export function ServiceTimes({ services, className }: ServiceTimesProps) {
  return (
    <dl className={cn("times grid gap-1", className)}>
      {services.map((service) => (
        <div key={service.id} className="flex items-baseline justify-between gap-6">
          <dt>{service.name}</dt>
          <dd className="font-medium whitespace-nowrap">{service.time}</dd>
        </div>
      ))}
    </dl>
  );
}
