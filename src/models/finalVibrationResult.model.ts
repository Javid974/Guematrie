import { Vibration } from "./vibration.model";
import { vibrationTarot } from "./vibrationTarot.model";

export interface FinalVibrationResult {
  lectureA: Vibration[];
  lectureB: Vibration[];
  lectureC: vibrationTarot | null;
  lectureAGroups: Vibration[][];
  shouldBeReturn: number;
  evolvingKarma: number;
  shouldBeReturnTarot: vibrationTarot;
  evolvingKarmaTarot: vibrationTarot;
  shouldBeReturnDetail: Vibration[];
  evolvingKarmaDetail: Vibration[];
}
