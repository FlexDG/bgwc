import { copy } from "@/content/copy";
import { services } from "@/content/services";
import type { Service } from "@/lib/schemas";

// Error pages are client components and cannot await. The build has already validated these lists.
export const errorPage = {
  title: copy.errorTitle.text,
  text: copy.errorBody.text,
  retry: copy.errorRetry.text,
  home: copy.goHome.text,
  timesTitle: copy.errorTimes.text,
  services: services as Service[],
};
