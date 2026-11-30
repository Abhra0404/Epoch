export interface YouTubeChannel {
  name: string;
  url: string;
  description: string;
  topics: string[];
}

export const youtubeChannels: YouTubeChannel[] = [
  {
    name: "Krish Naik",
    url: "https://www.youtube.com/@krishnaik06",
    description: "Machine Learning, Deep Learning, NLP, and Data Science tutorials in Hindi",
    topics: ["ML", "Deep Learning", "NLP", "Data Science"],
  },
  {
    name: "Campusx",
    url: "https://www.youtube.com/@campusx-official",
    description: "ML, Deep Learning, and Python tutorials explained in simple Hindi",
    topics: ["ML", "Python", "Deep Learning"],
  },
  {
    name: "Sheriyans AI School",
    url: "https://www.youtube.com/@sheryiansai",
    description: "AI and Machine Learning courses and tutorials in Hindi",
    topics: ["AI", "ML", "Deep Learning"],
  },
];
