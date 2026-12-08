export interface Lesson {
  id: string;
  title: string;
  newKeys: string[]; // keys introduced in this lesson, shown on the lesson card
  goalAccuracy: number; // percent needed to pass
  text: string;
}
