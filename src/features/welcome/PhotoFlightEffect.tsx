"use client";

import type { RefObject } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { flightAt, type Course, type Flight, type Place } from "./flight";
import { slots } from "./slots";

/** How far down the screen "Join us" has come up when the photos beside it set off. */
const LEAVE = 0.3;

const centre = (element: Element): Place => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + scrollY + height / 2, width };
};

/**
 * Carries the photos from their places around the statement into their cards. There is one element for each photo and it
 * lives in the card. Everything is measured, again after every resize.
 */
export function PhotoFlightEffect({ cards }: { cards: RefObject<HTMLElement | null> }) {
  useGSAP(
    () => {
      const statement = document.querySelector<HTMLElement>("#statement");
      const room = statement?.querySelector<HTMLElement>("[data-room]");
      const joinUs = document.querySelector<HTMLElement>("#sundays");
      const seats = gsap.utils.toArray<HTMLElement>("[data-slot]", statement);
      const photos = gsap.utils.toArray<HTMLElement>("[data-photo]", cards.current);
      if (!statement || !room || !joinUs) return;

      gsap.matchMedia().add(`${MOTION_OK} and (min-width: 64rem)`, () => {
        const place = photos.map((photo) => gsap.quickSetter(photo, "css") as (vars: gsap.TweenVars) => void);
        let flights: Flight[] = [];
        let course: Course = { holdFrom: 0, holdTo: 1, leave: 1, view: 1 };

        const measure = () => {
          const holdFrom = statement.getBoundingClientRect().top + scrollY;
          // The room is sticky. What counts is where its photos are when it comes to rest at the top of the section.
          const slid = room.getBoundingClientRect().top + scrollY - holdFrom;
          course = {
            holdFrom,
            holdTo: holdFrom + statement.offsetHeight - room.offsetHeight,
            leave: joinUs.getBoundingClientRect().top + scrollY - innerHeight * LEAVE,
            view: innerHeight,
          };
          flights = photos.flatMap((photo, index) => {
            const [slot, element] = [slots[index], seats[index]];
            if (!slot || !element || !photo.parentElement) return [];
            const seat = centre(element);
            // The frame around the photo never moves, so it shows where the photo belongs.
            return [{ ...slot, slot: { ...seat, y: seat.y - slid }, card: centre(photo.parentElement) }];
          });
        };
        const move = () => flights.forEach((flight, index) => place[index]?.(flightAt(scrollY, flight, course)));

        ScrollTrigger.create({
          trigger: statement,
          start: "top bottom",
          endTrigger: cards.current,
          end: "bottom top",
          onUpdate: move,
          onRefresh: () => {
            measure();
            move();
          },
        });
        return () => gsap.set(photos, { clearProps: "transform" });
      });
    },
    { scope: cards },
  );

  return null;
}
