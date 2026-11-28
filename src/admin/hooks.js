// Data and toast hooks for the admin panel. Kept apart from ui.jsx so that file only exports components.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, writeBatch } from "firebase/firestore";
import { db } from "../firebase";

export const ToastContext = createContext(() => {});
/** Returns toast(text, tone): tone is "success" (default) or "error". */
export const useToast = () => useContext(ToastContext);

/* ---------- Data ---------- */

const byOrder = (a, b) => (a.order ?? Infinity) - (b.order ?? Infinity);

/** Loads a whole collection sorted by its order field. Documents without one go last. */
export function useCollection(name) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /** Removes an item from the list straight away, before the server confirms. */
  const removeLocal = useCallback((id) => setItems((list) => list.filter((item) => item.id !== id)), []);

  const reload = useCallback(async () => {
    try {
      const snap = await getDocs(collection(db, name));
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(byOrder));
      setError("");
    } catch (e) {
      setError(`Couldn't load this list (${e.code || e.message}). Check your connection and reload the page.`);
    } finally {
      setLoading(false);
    }
  }, [name]);

  useEffect(() => { reload(); }, [reload]);

  /** Moves one item and saves the new order of the whole list. */
  const move = useCallback(async (from, to) => {
    if (to < 0 || to >= items.length) return;
    const next = [...items];
    next.splice(to, 0, next.splice(from, 1)[0]);
    const batch = writeBatch(db);
    next.forEach((item, i) => { if (item.order !== i + 1) batch.update(doc(db, name, item.id), { order: i + 1 }); });
    setItems(next.map((item, i) => ({ ...item, order: i + 1 })));
    try {
      await batch.commit();
    } catch (e) {
      setError(`Couldn't save the new order (${e.code || e.message}). Try again.`);
      reload();
    }
  }, [items, name, reload]);

  const nextOrder = items.reduce((max, item) => Math.max(max, item.order ?? 0), 0) + 1;

  return { items, loading, error, setError, reload, move, nextOrder, removeLocal };
}

/** A list of image links stored in one field of one document (skill icons, hover images). */
export function useImageList(collectionName, docId, field) {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const ref = useMemo(() => doc(db, collectionName, docId), [collectionName, docId]);

  useEffect(() => {
    getDoc(ref)
      .then((snap) => { const list = snap.data()?.[field]; setUrls(Array.isArray(list) ? list : []); })
      .catch((e) => setError(`Couldn't load these images (${e.code || e.message}). Reload the page to try again.`))
      .finally(() => setLoading(false));
  }, [ref, field]);

  const save = useCallback(async (next) => {
    const before = urls;
    setUrls(next);
    try {
      await setDoc(ref, { [field]: next }, { merge: true });
    } catch (e) {
      setUrls(before);
      throw e;
    }
  }, [ref, field, urls]);

  return { urls, loading, error, setError, save };
}

/** Warns before leaving the page with unsaved changes. */
export function useUnsavedGuard(dirty) {
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
}

/** Loads one document. data is null until it exists (for example, before the first resume upload). */
export function useDocument(collectionName, docId) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const ref = useMemo(() => doc(db, collectionName, docId), [collectionName, docId]);

  useEffect(() => {
    getDoc(ref)
      .then((snap) => setData(snap.exists() ? snap.data() : null))
      .catch((e) => setError(`Couldn't load this (${e.code || e.message}). Reload the page to try again.`))
      .finally(() => setLoading(false));
  }, [ref]);

  const save = useCallback(async (value) => { await setDoc(ref, value); setData(value); }, [ref]);
  const remove = useCallback(async () => { await deleteDoc(ref); setData(null); }, [ref]);

  return { data, loading, error, setError, save, remove };
}
