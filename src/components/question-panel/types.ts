export type QuestionChoice = {
  label: string;
  description: string;
  /** A longer explanation shown while the choice is focused. */
  preview?: string;
};

export type QuestionPrompt = {
  /** The question text; also the key the agent reads answers back under. */
  question: string;
  choices: QuestionChoice[];
  /** Zero or more choices may be picked. */
  multiSelect: boolean;
};

export type QuestionAnswer = {
  /** Labels in the order the user picked them. */
  labels: string[];
  /** Free text typed into the freeform input, when it was used. */
  notes?: string;
};

/** A parked `alnair/ask_user_question` request. */
export type QuestionRequest = {
  toolCallId: string;
  questions: QuestionPrompt[];
  /** `default` offers accept/cancel; `plan` adds the two interview exits. */
  mode: "default" | "plan";
};
