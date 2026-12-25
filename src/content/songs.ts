type Song = { title: string; src?: string };

// Titles exactly as the client wrote them. When a recording arrives, put the file in public/audio/ and add
// src: "/audio/file.mp3" to its line. The players switch on by themselves.
export const songs: Song[] = [
  { title: "Indak ng Papuri" },
  { title: "Pagsuko" },
  { title: "Kay sarap mag puri" },
  { title: "Yakapin mo ako Yahweh" },
  { title: "IKAW" },
  { title: "\"Paglaya\"" },
  { title: "Likha (contemporary)" },
  { title: "King of kings \"Victory\"" },
  { title: "Second coming (We are ready)" },
  { title: "Sa Ngalan Mo" },
  { title: "Walang Humpay" },
  { title: "Amazed by God (Thank you Lord)" },
];
