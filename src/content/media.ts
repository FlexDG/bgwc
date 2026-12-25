type MediaItem = {
  width: number;
  height: number;
  /** DRAFT. Describe what is happening; never name people. */
  alt: string;
  /** The part that must stay visible when the photo is cropped, in percent from the top left. */
  focal: [number, number];
  group?: string;
  /**
   * false keeps the photo out of public/ and off every page.
   * The held photos show, or may show, children. Change to true once the parents or guardians have agreed,
   * then run `npm run images`.
   */
  publish: boolean;
};

// Sizes are the optimized ones; `npm run images` fails if they do not match the files.
export const media: Record<string, MediaItem> = {
  "church-exterior": { width: 1501, height: 1047, alt: "Front of the church with its black gates and sign", focal: [45, 55], group: "Church", publish: true },
  "church-interior": { width: 2000, height: 1500, alt: "Congregation seated facing the stage and cross", focal: [52, 40], group: "Church", publish: true },
  "worship-01": { width: 2000, height: 2000, alt: "A worshipper praying with one arm raised", focal: [40, 42], group: "Worship", publish: true },
  "worship-02": { width: 2000, height: 2000, alt: "Raised hands silhouetted against the worship band", focal: [55, 45], group: "Worship", publish: true },
  "worship-03": { width: 2000, height: 1412, alt: "People worshipping with both hands lifted", focal: [52, 52], group: "Worship", publish: true },
  "band-singing": { width: 2000, height: 2000, alt: "Worship band singing beside a wooden cross", focal: [45, 48], group: "Worship", publish: true },
  "pastor-preaching": { width: 2000, height: 2000, alt: "A pastor preaching beside a cross, Lamentations 3:22 on the wall", focal: [40, 42], group: "Sunday gatherings", publish: true },
  "group-picture-01": { width: 1978, height: 1190, alt: "Church members posing together indoors", focal: [50, 55], group: "Sunday gatherings", publish: false },
  "group-picture-02": { width: 2000, height: 1129, alt: "Women of the church gathered around a cross", focal: [50, 45], group: "Sunday gatherings", publish: true },
  "group-picture-03": { width: 2000, height: 1143, alt: "A large group of church members in the hall", focal: [50, 52], group: "Sunday gatherings", publish: false },
  "group-picture-05": { width: 2000, height: 1499, alt: "A group standing in a row in front of the stage", focal: [52, 50], group: "Sunday gatherings", publish: true },
  "life-group-01": { width: 2000, height: 1500, alt: "A selfie of a youth group indoors", focal: [45, 45], group: "Life groups", publish: false },
  "life-group-02": { width: 2000, height: 1499, alt: "A life group gathered outdoors at night", focal: [48, 60], group: "Life groups", publish: false },
  "life-group-03": { width: 2000, height: 1499, alt: "Children sitting in a circle outdoors", focal: [50, 48], group: "Life groups", publish: false },
  "life-group-04": { width: 2000, height: 1500, alt: "A life group posing in a meeting room", focal: [50, 60], group: "Life groups", publish: false },
  "life-group-05": { width: 2000, height: 1506, alt: "A life group at an anniversary thanksgiving", focal: [50, 50], group: "Life groups", publish: false },
  "leadership-training-01": { width: 2000, height: 1500, alt: "Adults meeting around a long table", focal: [50, 58], group: "Leadership training", publish: true },
  "leadership-training-02": { width: 2000, height: 1506, alt: "Adults and children posing after a training session", focal: [50, 50], group: "Leadership training", publish: false },
  "worship-team": { width: 2000, height: 1628, alt: "The worship team standing together in front of the stage", focal: [50, 48], group: "Worship team", publish: true },
  "vision-2023-great-plenty": { width: 614, height: 604, alt: "2023, the year of great plenty", focal: [50, 50], group: "Yearly vision", publish: true },
  "vision-2024-great-harvest": { width: 828, height: 828, alt: "2024, the year of great harvest", focal: [50, 50], group: "Yearly vision", publish: true },
  "vision-2025-overflowing": { width: 788, height: 788, alt: "2025, the year of overflowing", focal: [50, 50], group: "Yearly vision", publish: true },
  "vision-2026-expansion": { width: 1080, height: 1080, alt: "2026, expansion", focal: [50, 50], group: "Yearly vision", publish: true },
};

/** Order of the groups on the gallery page, named as the client labelled them. Empty groups are skipped. */
export const galleryGroups = [
  "Worship",
  "Sunday gatherings",
  "Life groups",
  "Leadership training",
  "Worship team",
  "Church",
  "Yearly vision",
];
