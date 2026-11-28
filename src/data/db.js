import { getFirestore } from "firebase/firestore/lite";
import { app } from "../firebase";

/** The public site only reads, so it uses Firestore's smaller "lite" build. */
export const db = getFirestore(app);
