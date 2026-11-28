import { getFirestore } from "firebase/firestore";
import { app } from "../firebase";

/** The admin panel writes and batches, so it uses the full Firestore SDK. */
export const db = getFirestore(app);
