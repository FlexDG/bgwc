type StoryStep = { marker: string; title: string; text: string; photo?: string };

// Words copied from the story; a unit test checks each excerpt against it.
// The first two steps have no photo on purpose: the church has not sent any from those years, and a later
// photo beside "2014" would read as if it were taken then.
export const storySteps: StoryStep[] = [
  {
    marker: "2014",
    title: "A Bible study on Christmas Eve",
    text: "What started as a simple Bible study among family members and relatives eventually became something much greater than we could have ever imagined.",
  },
  {
    marker: "Fridays",
    title: "The family garage",
    text: "At that time, we were a small group of around 20 to 30 people. We had no grand plans, no large building, and no idea how far God would take us.",
  },
  {
    marker: "2017",
    title: "Construction begins",
    text: "In 2017, construction of our church building began, marking another significant chapter in our journey of faith.",
    photo: "church-exterior",
  },
  {
    marker: "Today",
    title: "A church in Mabalacat City",
    text: "Year after year, the Lord continued to add people to our congregation.",
    photo: "church-interior",
  },
];

// Photos that are held back drop out of the strip by themselves.
export const photoStrip = {
  top: ["church-interior", "worship-03", "group-picture-01", "worship-team", "leadership-training-01", "pastor-preaching"],
  bottom: ["group-picture-02", "worship-01", "group-picture-03", "band-singing", "group-picture-05", "worship-02"],
};
