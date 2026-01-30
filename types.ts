
export enum CharacterId {
  BLANKY = 'blanky',
  SOUL = 'soul',
  POEM = 'poem',
  KIAN = 'kian'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Character {
  id: CharacterId;
  name: string;
  role: string;
  description: string;
  avatar: string;
  color: string;
  model: string;
  voiceName: string;
}

export interface DailyQuote {
  text: string;
  author: string;
}

export interface TarotCard {
  name: string;
  meaning: string;
  imageEmoji: string;
}

export interface TarotReading {
  card: TarotCard;
  interpretation: string;
  date: string;
}

export interface UserProfile {
  nickname: string;
  hobbies: string;
  preferences: string;
  lastLogin: number;
}
