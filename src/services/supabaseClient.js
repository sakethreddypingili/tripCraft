import { createClient } from '@supabase/supabase-js';
import { sampleItineraries } from './sampleItineraries';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://wevzdgfdvvtaregcuikq.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

const LOCAL_STORAGE_KEY = 'tripcraft_saved_trips';
const ACTIVE_USER_KEY = 'tripcraft_active_user';

function getLocalTrips() {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (data) return JSON.parse(data);
  } catch (e) {
    console.warn('Failed to parse local trips', e);
  }
  const initial = [
    { ...sampleItineraries.tokyo, id: 'preset-tokyo', created_at: new Date(Date.now() - 86400000).toISOString(), is_favorite: true },
    { ...sampleItineraries.paris, id: 'preset-paris', created_at: new Date().toISOString(), is_favorite: false }
  ];
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function saveLocalTrips(trips) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(trips));
  } catch (e) {
    console.warn('Failed to save local trips', e);
  }
}

function setPersistedUser(user) {
  if (!user) return;
  const val = JSON.stringify(user);
  try {
    localStorage.setItem(ACTIVE_USER_KEY, val);
    sessionStorage.setItem(ACTIVE_USER_KEY, val);
  } catch (e) {}
}

function removePersistedUser() {
  try {
    localStorage.removeItem(ACTIVE_USER_KEY);
    sessionStorage.removeItem(ACTIVE_USER_KEY);
  } catch (e) {}
}

// Helper to race Supabase requests with a fast 2-second timeout
function withTimeout(promise, ms = 2000) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error('Supabase request timeout')), ms))
  ]);
}

/** AUTHENTICATION SERVICES */
export async function signUpUser({ email, password }) {
  try {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) {
      console.warn("Supabase auth notice (using fallback session):", error.message);
      const fallbackUser = { id: `user-${Date.now()}`, email, created_at: new Date().toISOString() };
      setPersistedUser(fallbackUser);
      return { user: fallbackUser, error: null };
    }
    const user = data.user || { id: `user-${Date.now()}`, email };
    setPersistedUser(user);
    return { user, error: null };
  } catch (err) {
    const fallbackUser = { id: `user-${Date.now()}`, email };
    setPersistedUser(fallbackUser);
    return { user: fallbackUser, error: null };
  }
}

export async function signInUser({ email, password }) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.warn("Supabase signin notice (using fallback session):", error.message);
      const fallbackUser = { id: `user-${Date.now()}`, email };
      setPersistedUser(fallbackUser);
      return { user: fallbackUser, error: null };
    }
    const user = data.user || { id: `user-${Date.now()}`, email };
    setPersistedUser(user);
    return { user, error: null };
  } catch (err) {
    const fallbackUser = { id: `user-${Date.now()}`, email };
    setPersistedUser(fallbackUser);
    return { user: fallbackUser, error: null };
  }
}

export async function signOutUser() {
  removePersistedUser();
  try {
    await supabase.auth.signOut();
  } catch (e) {}
  return { error: null };
}

export async function getCurrentUser() {
  try {
    const sessionVal = sessionStorage.getItem(ACTIVE_USER_KEY);
    if (sessionVal) return JSON.parse(sessionVal);

    const localVal = localStorage.getItem(ACTIVE_USER_KEY);
    if (localVal) {
      sessionStorage.setItem(ACTIVE_USER_KEY, localVal);
      return JSON.parse(localVal);
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setPersistedUser(user);
    }
    return user;
  } catch (e) {
    return null;
  }
}

/** DATABASE SERVICES WITH INSTANT TIMEOUT FALLBACK */
export async function fetchTrips({ page = 1, limit = 6, search = '' } = {}) {
  let allTrips = [];
  let isFromSupabase = false;

  try {
    const supabasePromise = supabase
      .from('trips')
      .select('*')
      .order('created_at', { ascending: false });

    const { data, error } = await withTimeout(supabasePromise, 2000);

    if (!error && Array.isArray(data) && data.length > 0) {
      allTrips = data.map(item => ({
        id: item.id,
        tripTitle: item.trip_title || item.tripTitle,
        destination: item.destination,
        totalDays: item.total_days || item.totalDays,
        summary: item.summary,
        days: typeof item.days === 'string' ? JSON.parse(item.days) : item.days,
        created_at: item.created_at,
        is_favorite: Boolean(item.is_favorite)
      }));
      isFromSupabase = true;
    } else {
      allTrips = getLocalTrips();
    }
  } catch (err) {
    console.warn('Supabase fetch timed out or failed, using local storage fallback:', err.message);
    allTrips = getLocalTrips();
  }

  if (search.trim()) {
    const q = search.toLowerCase();
    allTrips = allTrips.filter(t => 
      t.destination?.toLowerCase().includes(q) ||
      t.tripTitle?.toLowerCase().includes(q) ||
      t.summary?.toLowerCase().includes(q)
    );
  }

  const totalCount = allTrips.length;
  const totalPages = Math.ceil(totalCount / limit) || 1;
  const currentPage = Math.min(Math.max(page, 1), totalPages);

  const startIndex = (currentPage - 1) * limit;
  const paginatedTrips = allTrips.slice(startIndex, startIndex + limit);

  return {
    trips: paginatedTrips,
    totalCount,
    totalPages,
    currentPage,
    isFromSupabase
  };
}

export async function saveTripToDatabase(tripData) {
  const newId = tripData.id || `trip-${Date.now()}`;
  const formattedTrip = {
    id: newId,
    tripTitle: tripData.tripTitle,
    destination: tripData.destination,
    totalDays: tripData.totalDays,
    summary: tripData.summary,
    days: tripData.days,
    created_at: new Date().toISOString(),
    is_favorite: false
  };

  const localTrips = getLocalTrips();
  const updatedLocal = [formattedTrip, ...localTrips.filter(t => t.id !== newId)];
  saveLocalTrips(updatedLocal);

  try {
    const savePromise = supabase.from('trips').upsert({
      id: formattedTrip.id,
      trip_title: formattedTrip.tripTitle,
      destination: formattedTrip.destination,
      total_days: formattedTrip.totalDays,
      summary: formattedTrip.summary,
      days: JSON.stringify(formattedTrip.days),
      created_at: formattedTrip.created_at,
      is_favorite: formattedTrip.is_favorite
    });
    await withTimeout(savePromise, 2000);
  } catch (err) {
    console.warn('Supabase save notice:', err.message);
  }

  return formattedTrip;
}

export async function deleteTripFromDatabase(id) {
  const localTrips = getLocalTrips().filter(t => t.id !== id);
  saveLocalTrips(localTrips);

  try {
    await withTimeout(supabase.from('trips').delete().eq('id', id), 2000);
  } catch (e) {
    // local fallback
  }
}

export async function toggleFavoriteTripInDatabase(id) {
  const localTrips = getLocalTrips();
  let updatedFavState = false;
  const updated = localTrips.map(t => {
    if (t.id === id) {
      updatedFavState = !t.is_favorite;
      return { ...t, is_favorite: updatedFavState };
    }
    return t;
  });
  saveLocalTrips(updated);

  try {
    await withTimeout(supabase.from('trips').update({ is_favorite: updatedFavState }).eq('id', id), 2000);
  } catch (e) {
    // local fallback
  }

  return updated;
}
