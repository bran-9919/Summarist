import type { SubscriptionPlan, UserProfile } from "../types/book";

interface StoredAccount {
  uid: string;
  email: string;
  password: string;
  subscription: SubscriptionPlan;
  isGuest?: boolean;
  savedBookIds: string[];
  finishedBookIds: string[];
}

const ACCOUNTS_KEY = "summarist_accounts_v1";
const SESSION_KEY = "summarist_session_email_v1";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEFAULT_GUEST: StoredAccount = {
  uid: "guest-uid-001",
  email: "guest@gmail.com",
  password: "guest123",
  subscription: "basic",
  isGuest: true,
  savedBookIds: [],
  finishedBookIds: [],
};

function readAccounts(): Record<string, StoredAccount> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const parsed: Record<string, StoredAccount> = raw ? JSON.parse(raw) : {};
    if (!parsed[DEFAULT_GUEST.email]) {
      parsed[DEFAULT_GUEST.email] = { ...DEFAULT_GUEST };
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return { [DEFAULT_GUEST.email]: { ...DEFAULT_GUEST } };
  }
}

function writeAccounts(accounts: Record<string, StoredAccount>): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

function toProfile(account: StoredAccount): UserProfile {
  return {
    uid: account.uid,
    email: account.email,
    subscription: account.subscription,
    isGuest: account.isGuest,
    savedBookIds: [...account.savedBookIds],
    finishedBookIds: [...account.finishedBookIds],
  };
}

export function getCurrentUser(): UserProfile | null {
  try {
    const email = localStorage.getItem(SESSION_KEY);
    if (!email) return null;
    const accounts = readAccounts();
    const account = accounts[email.toLowerCase()];
    return account ? toProfile(account) : null;
  } catch {
    return null;
  }
}

export function registerAccount(emailRaw: string, password: string): UserProfile {
  const email = emailRaw.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    throw new Error("Invalid email");
  }
  if (password.length < 6) {
    throw new Error("Password should be at least 6 characters");
  }
  const accounts = readAccounts();
  if (accounts[email]) {
    throw new Error("Email already in use");
  }
  const newAccount: StoredAccount = {
    uid: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    email,
    password,
    subscription: "basic",
    savedBookIds: [],
    finishedBookIds: [],
  };
  accounts[email] = newAccount;
  writeAccounts(accounts);
  localStorage.setItem(SESSION_KEY, email);
  return toProfile(newAccount);
}

export function loginAccount(emailRaw: string, password: string): UserProfile {
  const email = emailRaw.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    throw new Error("Invalid email");
  }
  const accounts = readAccounts();
  const account = accounts[email];
  if (!account) {
    throw new Error("User not found");
  }
  if (account.password !== password) {
    throw new Error("Incorrect password");
  }
  localStorage.setItem(SESSION_KEY, email);
  return toProfile(account);
}

export function loginGuestAccount(): UserProfile {
  const accounts = readAccounts();
  const guest = accounts[DEFAULT_GUEST.email] ?? { ...DEFAULT_GUEST };
  accounts[DEFAULT_GUEST.email] = guest;
  writeAccounts(accounts);
  localStorage.setItem(SESSION_KEY, guest.email);
  return toProfile(guest);
}

export function loginGoogleAccount(): UserProfile {
  const googleEmail = "google.user@gmail.com";
  const accounts = readAccounts();
  if (!accounts[googleEmail]) {
    accounts[googleEmail] = {
      uid: "google-uid-001",
      email: googleEmail,
      password: crypto.randomUUID ? crypto.randomUUID() : "google-oauth",
      subscription: "basic",
      savedBookIds: [],
      finishedBookIds: [],
    };
    writeAccounts(accounts);
  }
  localStorage.setItem(SESSION_KEY, googleEmail);
  return toProfile(accounts[googleEmail]);
}

export function sendPasswordResetEmail(emailRaw: string): string {
  const email = emailRaw.trim().toLowerCase();
  if (!EMAIL_REGEX.test(email)) {
    throw new Error("Invalid email");
  }
  return `Password reset link sent to ${email}. Check your inbox!`;
}

export function logoutAccount(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function updateAccountSubscription(
  emailRaw: string,
  plan: SubscriptionPlan
): UserProfile | null {
  const email = emailRaw.trim().toLowerCase();
  const accounts = readAccounts();
  const account = accounts[email];
  if (!account) return null;
  account.subscription = plan;
  writeAccounts(accounts);
  return toProfile(account);
}

export function toggleAccountSavedBook(
  emailRaw: string,
  bookId: string
): UserProfile | null {
  const email = emailRaw.trim().toLowerCase();
  const accounts = readAccounts();
  const account = accounts[email];
  if (!account) return null;
  const exists = account.savedBookIds.includes(bookId);
  account.savedBookIds = exists
    ? account.savedBookIds.filter((id) => id !== bookId)
    : [...account.savedBookIds, bookId];
  writeAccounts(accounts);
  return toProfile(account);
}

export function markAccountFinishedBook(
  emailRaw: string,
  bookId: string
): UserProfile | null {
  const email = emailRaw.trim().toLowerCase();
  const accounts = readAccounts();
  const account = accounts[email];
  if (!account) return null;
  if (!account.finishedBookIds.includes(bookId)) {
    account.finishedBookIds = [...account.finishedBookIds, bookId];
    writeAccounts(accounts);
  }
  return toProfile(account);
}
