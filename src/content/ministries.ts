type Ministry = { id: string; name: string; description: string; draft: boolean; photo: string; standIn?: string };

// The names come from the client: a list, and the labels on their photos. Descriptions are DRAFT until the client
// approves them. The order is the order of the cards on the home page: two wide ones, then three.
// `standIn` shows while `photo` is held back in media.ts.
export const ministries: Ministry[] = [
  {
    id: "worship-team",
    name: "Worship team",
    description: "Sing or play with the team on Sundays.",
    draft: true,
    photo: "worship-team",
  },
  {
    id: "youth",
    name: "Youth",
    description: "Young people gather at the 1:00 PM service.",
    draft: true,
    photo: "life-group-01",
    standIn: "worship-02",
  },
  {
    id: "life-groups",
    name: "Life groups",
    description: "Meet in smaller groups to read the Word and get to know each other.",
    draft: true,
    photo: "life-group-05",
    standIn: "group-picture-02",
  },
  {
    id: "leadership-training",
    name: "Leadership training",
    description: "For those who are learning to lead in the church.",
    draft: true,
    photo: "leadership-training-01",
  },
  {
    id: "volunteers",
    name: "Volunteers",
    description: "Help with the things that make Sunday happen.",
    draft: true,
    photo: "group-picture-03",
    standIn: "church-interior",
  },
];
