import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";
import { auth, ready } from "./admin-firebase";

/**
 * Asks the server whether the signed-in account is the admin. Who the admin is
 * lives only in the Firestore security rules, which only let the admin read
 * the adminCheck collection, so a refusal means "not the admin".
 */
async function checkAdmin() {
  try {
    await getDoc(doc(db, "adminCheck", "status"));
    return true;
  } catch (error) {
    if (error.code === "permission-denied") return false;
    throw error;
  }
}

/** status is "loading", "checking", "admin" or "signed-out". */
export function useAdmin() {
  const [state, setState] = useState({ status: "loading", user: null, error: "" });

  useEffect(() => {
    let active = true;
    let stop = () => {};

    ready.finally(() => {
      if (!active) return;
      stop = onAuthStateChanged(auth, async (user) => {
        if (!user) {
          setState((s) => ({ status: "signed-out", user: null, error: s.error }));
          return;
        }
        setState({ status: "checking", user, error: "" });
        let error = "This account does not have admin access.";
        try {
          if (await checkAdmin()) {
            if (active) setState({ status: "admin", user, error: "" });
            return;
          }
        } catch {
          error = "Could not confirm admin access. Check your connection and try again.";
        }
        if (active) setState({ status: "signed-out", user: null, error });
        await signOut(auth);
      });
    });

    return () => {
      active = false;
      stop();
    };
  }, []);

  return state;
}
