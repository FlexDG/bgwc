import { Archivo, Onest } from "next/font/google";

// next/font downloads these at build time and serves them from our own address.
export const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-archivo", display: "swap" });
export const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });
