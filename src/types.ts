export type UserDetails = {
  fullName: string;
  email: string;
  contact: string;
  age: string;
};

export type AssessmentPayload = {
  user: UserDetails;
  score: number;
  answers: Record<number, number>;
};








