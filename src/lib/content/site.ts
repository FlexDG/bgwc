import { nav } from "@/content/nav";
import { people } from "@/content/people";
import { services } from "@/content/services";
import { site } from "@/content/site";
import {
  navSchema,
  peopleSchema,
  servicesSchema,
  siteSchema,
  type NavItem,
  type Person,
  type Service,
  type Site,
} from "@/lib/schemas";

export async function getSite(): Promise<Site> {
  return siteSchema.parse(site);
}

export async function getNav(): Promise<NavItem[]> {
  return navSchema.parse(nav);
}

export async function getServices(): Promise<Service[]> {
  return servicesSchema.parse(services);
}

export async function getPeople(): Promise<Person[]> {
  return peopleSchema.parse(people);
}
