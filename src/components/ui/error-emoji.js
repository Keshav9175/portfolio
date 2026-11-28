import { emotes } from "../../data/home-content";

/** The crystal head emoji from the About page, picked by mood, for error screens. */
export const ERROR_EMOJI = {
  lost: emotes.find((src) => src.includes("p8-shok")),
  broken: emotes.find((src) => src.includes("p6-anoyed")),
  offline: emotes.find((src) => src.includes("p2-sleep")),
};
