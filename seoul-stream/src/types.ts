import { type Type } from "@google/genai";

export interface Drama {
  id: string;
  title: string;
  originalTitle: string;
  year: number;
  rating: number;
  status: "Trending" | "Completed" | "Ongoing";
  description: string;
  genres: string[];
  imageUrl: string;
  bannerUrl: string;
  episodes: number;
  type: "Drama" | "Movie";
}

export interface Review {
  id: string;
  dramaId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface UserHistory {
  viewedDramas: string[];
  ratings: Record<string, number>;
}

export const DRAMAS: Drama[] = [
  {
    id: "squid-game",
    title: "Squid Game",
    originalTitle: "오징어 게임",
    year: 2021,
    rating: 9.0,
    status: "Trending",
    description: "Hundreds of cash-strapped players accept a strange invitation to compete in children's games. Inside, a tempting prize awaits with deadly high stakes.",
    genres: ["Action", "Thriller", "Survival"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/dDlEmu3EZ0Pgg93K2SVnLCndB6z.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/6Yda49V6mS9KHNi8796mS9KHNi8.jpg",
    episodes: 9,
    type: "Drama"
  },
  {
    id: "queen-of-tears",
    title: "Queen of Tears",
    originalTitle: "눈물의 여왕",
    year: 2024,
    rating: 9.3,
    status: "Trending",
    description: "The queen of department stores and the prince of supermarkets weather a marital crisis — until love miraculously begins to bloom again.",
    genres: ["Romance", "Drama", "Family"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/pijPiiy8yR6fI5R6x8v5S9x5S0S.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/pijPiiy8yR6fI5R6x8v5S9x5S0S.jpg",
    episodes: 16,
    type: "Drama"
  },
  {
    id: "the-glory",
    title: "The Glory",
    originalTitle: "더 글로리",
    year: 2022,
    rating: 9.1,
    status: "Completed",
    description: "A woman seeks revenge against the bullies who destroyed her childhood and left her with deep emotional and physical scars.",
    genres: ["Revenge", "Thriller", "Melodrama"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/6Yda49V6mS9KHNi8796mS9KHNi8.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/6oYda49V6mS9KHNi8796mS9KHNi8.jpg",
    episodes: 16,
    type: "Drama"
  },
  {
    id: "business-proposal",
    title: "Business Proposal",
    originalTitle: "사내 맞선",
    year: 2022,
    rating: 9.2,
    status: "Completed",
    description: "In disguise as her friend, Ha-ri attends a blind date to scare away her prospective suitor. But plans go awry when he turns out to be her CEO.",
    genres: ["Romance", "Comedy"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/7oXl9QoR859U6X5S0S9x5S0S9.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/7oXl9QoR859U6X5S0S9x5S0S9.jpg",
    episodes: 12,
    type: "Drama"
  },
  {
    id: "hometown-cha-cha-cha",
    title: "Hometown Cha-Cha-Cha",
    originalTitle: "갯마을 차차차",
    year: 2021,
    rating: 9.4,
    status: "Completed",
    description: "A big-city dentist opens up a practice in a close-knit seaside village, home to a charming jack-of-all-trades who is her polar opposite in every way.",
    genres: ["Romance", "Comedy", "Slice of Life"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/5oXl9QoR859U6X5S0S9x5S0S9.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/5oXl9QoR859U6X5S0S9x5S0S9.jpg",
    episodes: 16,
    type: "Drama"
  },
  {
    id: "twenty-five-twenty-one",
    title: "Twenty-Five Twenty-One",
    originalTitle: "스물다섯 스물하나",
    year: 2022,
    rating: 9.5,
    status: "Completed",
    description: "In a time when dreams seem out of reach, a teen fencer pursues big ambitions and meets a hardworking young man who seeks to rebuild his life.",
    genres: ["Romance", "Drama", "Youth"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/4oXl9QoR859U6X5S0S9x5S0S9.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/4oXl9QoR859U6X5S0S9x5S0S9.jpg",
    episodes: 16,
    type: "Drama"
  },
  {
    id: "marry-my-husband",
    title: "Marry My Husband",
    originalTitle: "내 남편과 결혼해줘",
    year: 2024,
    rating: 9.0,
    status: "Trending",
    description: "A terminally ill woman who was murdered by her husband and her best friend travels back ten years into the past to seek revenge.",
    genres: ["Fantasy", "Revenge", "Romance"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/3oXl9QoR859U6X5S0S9x5S0S9.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/3oXl9QoR859U6X5S0S9x5S0S9.jpg",
    episodes: 16,
    type: "Drama"
  },
  {
    id: "crash-landing-on-you",
    title: "Crash Landing on You",
    originalTitle: "사랑의 불시착",
    year: 2019,
    rating: 9.4,
    status: "Completed",
    description: "A paragliding accident drops a South Korean heiress in North Korea — and into the life of an army officer.",
    genres: ["Romance", "Comedy"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/8uNnS0iH7WwX8G9Xv7O8uC7Xj8.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/8uNnS0iH7WwX8G9Xv7O8uC7Xj8.jpg",
    episodes: 16,
    type: "Drama"
  },
  {
    id: "all-of-us-are-dead",
    title: "All of Us Are Dead",
    originalTitle: "지금 우리 학교는",
    year: 2022,
    rating: 8.5,
    status: "Completed",
    description: "A high school becomes ground zero for a zombie virus outbreak. Trapped students must fight their way out.",
    genres: ["Horror", "Action", "Thriller"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/6N0vV4iXG9XjGv9XjGv9XjGv9X.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/6N0vV4iXG9XjGv9XjGv9XjGv9X.jpg",
    episodes: 12,
    type: "Drama"
  },
  {
    id: "vincenzo",
    title: "Vincenzo",
    originalTitle: "빈센조",
    year: 2021,
    rating: 8.9,
    status: "Completed",
    description: "A Korean-Italian mafia lawyer gives a conglomerate a taste of its own medicine with a side of justice.",
    genres: ["Crime", "Comedy", "Action"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/7da49V6mS9KHNi8796mS9KHNi8.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/7da49V6mS9KHNi8796mS9KHNi8.jpg",
    episodes: 20,
    type: "Drama"
  },
  {
    id: "extraordinary-attorney-woo",
    title: "Extraordinary Attorney Woo",
    originalTitle: "이상한 변호사 우영우",
    year: 2022,
    rating: 9.1,
    status: "Completed",
    description: "Brilliant attorney Woo Young-woo tackles challenges in the courtroom and beyond as a woman on the autism spectrum.",
    genres: ["Law", "Slice of Life"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/p6N0vV4iXG9XjGv9XjGv9XjGv9X.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/p6N0vV4iXG9XjGv9XjGv9XjGv9X.jpg",
    episodes: 16,
    type: "Drama"
  },
  {
    id: "parasite",
    title: "Parasite",
    originalTitle: "기생충",
    year: 2019,
    rating: 9.5,
    status: "Completed",
    description: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
    genres: ["Thriller", "Black Comedy"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/7IiTTjSFeXv7MWUjsS7TuZcMGYq.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/hiK5jshzhydv9SS3oKxyZaUoqkP.jpg",
    episodes: 1,
    type: "Movie"
  },
  {
    id: "train-to-busan",
    title: "Train to Busan",
    originalTitle: "부산행",
    year: 2016,
    rating: 9.0,
    status: "Completed",
    description: "While a zombie virus breaks out in South Korea, passengers struggle to survive on the train from Seoul to Busan.",
    genres: ["Horror", "Action", "Thriller"],
    imageUrl: "https://image.tmdb.org/t/p/w600_and_h900_bestv2/4N0vV4iXG9XjGv9XjGv9XjGv9X.jpg",
    bannerUrl: "https://image.tmdb.org/t/p/original/4N0vV4iXG9XjGv9XjGv9XjGv9X.jpg",
    episodes: 1,
    type: "Movie"
  }
];
