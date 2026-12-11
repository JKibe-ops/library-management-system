import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { fetchJson } from "../api.js";
import { useAuth } from "./AuthContext.jsx";

const LEGACY_STORAGE_KEY = "open-shelf-reading-list";
const GUEST_STORAGE_KEY = `${LEGACY_STORAGE_KEY}:guest`;
const ACCOUNT_STORAGE_PREFIX = `${LEGACY_STORAGE_KEY}:account:`;
const ReadingListContext = createContext(null);

function getAccountStorageKey(userId) {
  return `${ACCOUNT_STORAGE_PREFIX}${userId}`;
}

function readStoredList(userId = null) {
  const key = userId ? getAccountStorageKey(userId) : GUEST_STORAGE_KEY;
  try {
    let storedList = localStorage.getItem(key);
    if (!userId && !storedList) {
      storedList = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (storedList) {
        localStorage.setItem(GUEST_STORAGE_KEY, storedList);
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
    }
    if (!storedList) return [];

    const books = JSON.parse(storedList);
    if (!Array.isArray(books)) {
      throw new Error("Stored reading list must be an array.");
    }
    return books.filter((book) => book && typeof book.id === "string");
  } catch (error) {
    console.error("Could not restore the reading list from local storage.", error);
    return [];
  }
}

function getBooksFromResponse(items) {
  if (!Array.isArray(items) || items.some((item) => !item?.book?.id)) {
    throw new Error("The reading list response was not in the expected format.");
  }
  return items.map((item) => item.book);
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case "ADD_BOOK":
      return state.some((book) => book.id === action.book.id)
        ? state
        : [...state, action.book];
    case "REMOVE_BOOK":
      return state.filter((book) => book.id !== action.bookId);
    case "CLEAR_LIST":
      return [];
    case "REPLACE_LIST":
      return action.books;
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const { token, user } = useAuth();
  const userId = user?.id || null;
  const [books, dispatch] = useReducer(
    readingListReducer,
    userId,
    (storedUserId) => readStoredList(storedUserId),
  );
  const [readyUserId, setReadyUserId] = useState(userId ? null : "guest");
  const [syncError, setSyncError] = useState("");
  const syncQueue = useRef(Promise.resolve());
  const pendingMerge = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    if (!token || !userId) {
      setSyncError("");
      dispatch({ type: "REPLACE_LIST", books: readStoredList() });
      setReadyUserId("guest");
      return () => controller.abort();
    }
    if (pendingMerge.current?.userId === userId) {
      const mergedBooks = pendingMerge.current.books;
      pendingMerge.current = null;
      try {
        localStorage.setItem(GUEST_STORAGE_KEY, "[]");
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      } catch (error) {
        console.error("Could not clear the merged guest reading list.", error);
        setSyncError("The guest list was merged, but could not be cleared from this browser.");
      }
      dispatch({ type: "REPLACE_LIST", books: mergedBooks });
      setReadyUserId(userId);
      return () => controller.abort();
    }
    if (readyUserId === userId) return undefined;

    setReadyUserId(null);
    dispatch({ type: "REPLACE_LIST", books: readStoredList(userId) });
    setSyncError("");
    fetchJson("/users/me/reading-list", {
      headers: { Authorization: `Bearer ${token}` },
      signal: controller.signal,
    })
      .then((items) => {
        const accountBooks = getBooksFromResponse(items);
        localStorage.setItem(getAccountStorageKey(userId), JSON.stringify(accountBooks));
        dispatch({ type: "REPLACE_LIST", books: accountBooks });
        setReadyUserId(userId);
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error("Could not load the account reading list.", error);
          setSyncError(error.message || "The account reading list could not be loaded.");
        }
      });

    return () => controller.abort();
  }, [readyUserId, token, userId]);

  useEffect(() => {
    if (userId ? readyUserId !== userId : readyUserId !== "guest") return;
    const key = userId ? getAccountStorageKey(userId) : GUEST_STORAGE_KEY;
    try {
      localStorage.setItem(key, JSON.stringify(books));
    } catch (error) {
      console.error("Could not persist the reading list to local storage.", error);
      setSyncError("The reading list could not be saved in this browser.");
    }
  }, [books, readyUserId, userId]);

  useEffect(() => {
    if (!token || !userId || readyUserId !== userId) return;
    const bookIds = books.map((book) => book.id);
    syncQueue.current = syncQueue.current.then(async () => {
      try {
        await fetchJson("/users/me/reading-list", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ bookIds }),
        });
        setSyncError("");
      } catch (error) {
        console.error("Could not sync the account reading list.", error);
        setSyncError(error.message || "The account reading list could not be synced.");
      }
    });
  }, [books, readyUserId, token, userId]);

  const addBook = useCallback((book) => {
    dispatch({ type: "ADD_BOOK", book });
  }, []);

  const removeBook = useCallback((bookId) => {
    dispatch({ type: "REMOVE_BOOK", bookId });
  }, []);

  const clearList = useCallback(() => {
    dispatch({ type: "CLEAR_LIST" });
  }, []);

  const mergeGuestList = useCallback(async (accessToken, accountId) => {
    if (!accessToken || typeof accountId !== "string") {
      throw new Error("The authentication response was incomplete.");
    }
    const response = await fetchJson("/users/me/reading-list/merge", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ bookIds: books.map((book) => book.id) }),
    });
    const accountBooks = getBooksFromResponse(response);
    try {
      localStorage.setItem(getAccountStorageKey(accountId), JSON.stringify(accountBooks));
    } catch (error) {
      console.error("Could not save the merged reading list locally.", error);
      throw new Error("The merged reading list could not be saved in this browser.");
    }
    pendingMerge.current = { userId: accountId, books: accountBooks };
    setSyncError("");
  }, [books]);

  const value = useMemo(
    () => ({
      books,
      count: books.length,
      syncError,
      addBook,
      removeBook,
      clearList,
      mergeGuestList,
    }),
    [addBook, books, clearList, mergeGuestList, removeBook, syncError],
  );

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error("useReadingList must be used within a ReadingListProvider.");
  }
  return context;
}
