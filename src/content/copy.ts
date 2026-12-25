// Words written for the site. Everything here is DRAFT until the client approves it.
// Once a line is approved, change its `draft` to false.
const draft = (text: string) => ({ text, draft: true });

export const copy = {
  heroTitle: draft("Come through the gate."),
  heroBody: draft(
    "What started as a Bible study in a family garage is now a church in Mabalacat City. Join us this Sunday.",
  ),
  heroCta: draft("Plan your Sunday"),
  /** Shown when a setting on the device has turned the 3D off. */
  heroIn3d: draft("View in 3D"),
  heroMusic: draft("Original songs, coming soon"),
  frontWordmark: draft("Beautiful Gate"),
  frontSub: draft("Worship Center, Mabalacat City"),
  // Adapted from the story.
  statement: draft(
    "We want to worship Him, study His Word, grow together in His presence, and point people to Jesus Christ.",
  ),
  sundayTitle: draft("Join us this Sunday"),
  /** The part of the title that is set in gold. */
  sundayAccent: draft("Sunday"),
  joinTitle: draft("Find your place"),
  soonTitle: draft("Our own songs are on the way"),
  visionTitle: draft("What we have been believing for"),
  wordTitle: draft("The Word"),
  visitTitle: draft("Find us in Mabiga"),
  closingTitle: draft("The gate is open. See you Sunday."),
  storyIntro: draft("From a family garage to the church we have today."),
  visitIntro: draft("We meet three times every Sunday. Come to whichever service suits you."),
  musicIntro: draft("Twelve original songs from our worship team. Recordings will play here once they are ready."),
  galleryIntro: draft("Sundays, worship and the people who make up this church."),
  joinIntro: draft("Tell us where you would like to help and we will take it from there."),
  contactIntro: draft("The quickest way to reach us is a message on Facebook."),
  contactTitle: draft("Talk to us"),
  galleryTitle: draft("Gallery"),
  songsTitle: draft("The songs"),
  timelineTitle: draft("How we got here"),
  whoTitle: draft("Who we are"),
  thisSunday: draft("This Sunday"),
  addressTitle: draft("Where we are"),
  timesTitle: draft("When we meet"),
  directTitle: draft("Email and phone"),
  photoHint: draft("Look for the black gates."),

  // Buttons. The same action keeps the same words everywhere.
  learnMore: draft("Learn more"),
  directions: draft("Get directions"),
  message: draft("Message us on Facebook"),
  follow: draft("Follow us on Facebook"),
  readStory: draft("Read the whole story"),
  seeSongs: draft("See the songs"),
  hearSongs: draft("Listen to the songs"),
  seeGallery: draft("See the gallery"),
  goHome: draft("Go to the home page"),

  notFoundTitle: draft("This page is not here."),
  notFoundBody: draft("The link may be old or mistyped. The home page has everything you need for Sunday."),
  errorTitle: draft("This page did not load."),
  errorBody: draft("Something went wrong on our side. Try again, or go back to the home page."),
  errorRetry: draft("Try again"),
  errorTimes: draft("We still meet this Sunday"),
};
