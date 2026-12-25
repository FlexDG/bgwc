type Site = {
  name: string;
  shortName: string;
  slogan: string;
  sloganWords: string[];
  address: { line1: string; line2: string; city: string; region: string; postalCode: string; area: string };
  facebook: string;
  messenger: string;
  instagram?: string;
  email?: string;
  phone?: string;
};

// Leave instagram, email and phone out until the client sends them. Every place that shows them stays hidden.
export const site: Site = {
  name: "Beautiful Gate Worship Center",
  shortName: "BGWC",
  // Provisional: the client ticked "one slogan" without saying which line. Taken from their story.
  slogan: "It has never been about us. It has always been about the Lord Jesus Christ.",
  // The words of the slogan that stand very large on the home page.
  sloganWords: ["Lord", "Jesus", "Christ"],
  address: {
    line1: "Lot 14 Block 04 Beverly Ville Subdivision",
    line2: "Barangay Mabiga",
    city: "Mabalacat City",
    region: "Pampanga",
    postalCode: "2010",
    area: "Mabiga, Mabalacat City",
  },
  facebook: "https://www.facebook.com/beautifulgateofficial",
  messenger: "https://m.me/beautifulgateofficial",
};
