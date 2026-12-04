import {
  collection,
  deleteDoc,
  doc,
  documentId,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  writeBatch,
  type DocumentData,
  type Query,
  type QueryDocumentSnapshot,
  type QuerySnapshot,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  isValidDateStr,
  isWeekday,
  migrateLegacyDayIndexToDate,
  ROOMS,
} from '../data/rooms';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { Booking } from '../types';

const BOOKINGS_COLLECTION = 'bookings';
const VALID_ROOM_IDS = new Set(ROOMS.map((r) => r.id));

function sanitizeBookingPayload(data: Omit<Booking, 'id'>) {
  const roomId = VALID_ROOM_IDS.has(data.roomId) ? data.roomId : ROOMS[0].id;
  const date = isValidDateStr(data.date) ? data.date : '';
  const title = data.title.trim().slice(0, 200);
  const requestor = data.requestor.trim().slice(0, 120);
  const email = data.email.trim().slice(0, 160);
  const startHour = Number(data.startHour);
  const endHour = Number(data.endHour);
  const status = data.status === 'approved' ? 'approved' : 'pending';

  if (!date || !isWeekday(date)) {
    throw new Error('Invalid booking date (must be YYYY-MM-DD, Monday–Friday).');
  }
  if (!title || !requestor) {
    throw new Error('Title and requestor name are required.');
  }
  if (
    Number.isNaN(startHour) ||
    Number.isNaN(endHour) ||
    startHour < 8 ||
    startHour > 16.5 ||
    endHour < 8.5 ||
    endHour > 17 ||
    endHour <= startHour
  ) {
    throw new Error('Invalid booking hours (08:00 AM – 05:00 PM WIB).');
  }

  return {
    roomId,
    date,
    startHour,
    endHour,
    title,
    requestor,
    email,
    status,
  } as const;
}

function mapDocToBooking(docSnap: QueryDocumentSnapshot): Booking | null {
  const raw = docSnap.data() as Record<string, unknown>;
  const dateStr = isValidDateStr(raw.date)
    ? raw.date
    : migrateLegacyDayIndexToDate(raw.dayIndex);
  if (!dateStr || typeof raw.roomId !== 'string' || !VALID_ROOM_IDS.has(raw.roomId)) {
    return null;
  }
  return {
    id: docSnap.id,
    roomId: raw.roomId,
    date: dateStr,
    startHour: Number(raw.startHour),
    endHour: Number(raw.endHour),
    title: String(raw.title ?? ''),
    requestor: String(raw.requestor ?? ''),
    email: String(raw.email ?? ''),
    status: raw.status === 'approved' ? 'approved' : 'pending',
  };
}

export function subscribeToBookings(
  onBookings: (bookings: Booking[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const bookingsQuery = query(
    collection(db, BOOKINGS_COLLECTION),
    orderBy('date', 'desc'),
    limit(10000)
  );
  return onSnapshot(
    bookingsQuery,
    (snapshot) => {
      const items: Booking[] = [];
      snapshot.forEach((docSnap) => {
        const mapped = mapDocToBooking(docSnap);
        if (mapped) items.push(mapped);
      });
      items.sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour);
      onBookings(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, BOOKINGS_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function fetchAllBookingsForBackup(): Promise<Booking[]> {
  const allBookings: Booking[] = [];
  const pageSize = 5000;
  let lastDoc: QueryDocumentSnapshot<DocumentData> | null = null;

  try {
    while (true) {
      const pageQuery: Query<DocumentData> = lastDoc
        ? query(
            collection(db, BOOKINGS_COLLECTION),
            orderBy(documentId()),
            startAfter(lastDoc),
            limit(pageSize)
          )
        : query(collection(db, BOOKINGS_COLLECTION), orderBy(documentId()), limit(pageSize));

      const snapshot: QuerySnapshot<DocumentData> = await getDocs(pageQuery);
      snapshot.forEach((docSnap) => {
        const mapped = mapDocToBooking(docSnap);
        if (mapped) allBookings.push(mapped);
      });

      if (snapshot.docs.length < pageSize) {
        break;
      }
      lastDoc = snapshot.docs[snapshot.docs.length - 1];
    }

    allBookings.sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour);
    return allBookings;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, BOOKINGS_COLLECTION);
  }
}

export async function resetBookingsInFirestore(
  mode: 'all' | 'past',
  todayWibDate: string
): Promise<{ deletedCount: number; totalBefore: number }> {
  const pageSize = 5000;
  const targetRefs: QueryDocumentSnapshot<DocumentData>['ref'][] = [];
  let totalBefore = 0;
  let lastDoc: QueryDocumentSnapshot<DocumentData> | null = null;

  try {
    while (true) {
      const pageQuery: Query<DocumentData> = lastDoc
        ? query(
            collection(db, BOOKINGS_COLLECTION),
            orderBy(documentId()),
            startAfter(lastDoc),
            limit(pageSize)
          )
        : query(collection(db, BOOKINGS_COLLECTION), orderBy(documentId()), limit(pageSize));

      const snapshot: QuerySnapshot<DocumentData> = await getDocs(pageQuery);
      totalBefore += snapshot.docs.length;

      snapshot.forEach((docSnap) => {
        if (mode === 'all') {
          targetRefs.push(docSnap.ref);
          return;
        }
        const mapped = mapDocToBooking(docSnap);
        if (mapped && mapped.date < todayWibDate) {
          targetRefs.push(docSnap.ref);
        }
      });

      if (snapshot.docs.length < pageSize) {
        break;
      }
      lastDoc = snapshot.docs[snapshot.docs.length - 1];
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, BOOKINGS_COLLECTION);
  }

  const chunkSize = 450;
  try {
    for (let i = 0; i < targetRefs.length; i += chunkSize) {
      const batch = writeBatch(db);
      const chunk = targetRefs.slice(i, i + chunkSize);
      chunk.forEach((ref) => batch.delete(ref));
      await batch.commit();
    }
    return { deletedCount: targetRefs.length, totalBefore };
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, BOOKINGS_COLLECTION);
  }
}

export async function clearAllRecordedEmailsInFirestore(adminName: string): Promise<number> {
  const pageSize = 5000;
  const targetRefs: QueryDocumentSnapshot<DocumentData>['ref'][] = [];
  let lastDoc: QueryDocumentSnapshot<DocumentData> | null = null;

  try {
    while (true) {
      const pageQuery: Query<DocumentData> = lastDoc
        ? query(
            collection(db, BOOKINGS_COLLECTION),
            orderBy(documentId()),
            startAfter(lastDoc),
            limit(pageSize)
          )
        : query(collection(db, BOOKINGS_COLLECTION), orderBy(documentId()), limit(pageSize));

      const snapshot: QuerySnapshot<DocumentData> = await getDocs(pageQuery);

      snapshot.forEach((docSnap) => {
        const raw = docSnap.data() as Record<string, unknown>;
        const hasEmail = typeof raw.email === 'string' && raw.email.trim().length > 0;
        const hasLegacyAdminEmail =
          typeof raw.updatedBy === 'string' && raw.updatedBy.includes('@');
        if (hasEmail || hasLegacyAdminEmail) {
          targetRefs.push(docSnap.ref);
        }
      });

      if (snapshot.docs.length < pageSize) {
        break;
      }
      lastDoc = snapshot.docs[snapshot.docs.length - 1];
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, BOOKINGS_COLLECTION);
  }

  if (targetRefs.length === 0) {
    return 0;
  }

  const cleanAdmin = adminName.slice(0, 160);
  const chunkSize = 450;
  try {
    for (let i = 0; i < targetRefs.length; i += chunkSize) {
      const batch = writeBatch(db);
      const chunk = targetRefs.slice(i, i + chunkSize);
      chunk.forEach((ref) =>
        batch.update(ref, {
          email: '',
          updatedBy: cleanAdmin,
          updatedAt: serverTimestamp(),
        })
      );
      await batch.commit();
    }
    return targetRefs.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, BOOKINGS_COLLECTION);
  }
}

export async function createBookingsInFirestore(
  data: Omit<Booking, 'id'>,
  targetDates: string[],
  adminEmail?: string | null
): Promise<Booking[]> {
  const dates = targetDates.length > 0 ? targetDates : [data.date];
  const baseId = Date.now();
  const batch = writeBatch(db);
  const created: Booking[] = [];

  try {
    dates.forEach((d, idx) => {
      const clean = sanitizeBookingPayload({ ...data, date: d });
      const docId = `b_${baseId}_${idx}`;
      const docRef = doc(db, BOOKINGS_COLLECTION, docId);
      const payload: Record<string, unknown> = {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (clean.status === 'approved' && adminEmail) {
        payload.updatedBy = adminEmail.slice(0, 160);
      }
      batch.set(docRef, payload);
      created.push({
        id: docId,
        ...clean,
      });
    });

    await batch.commit();
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, BOOKINGS_COLLECTION);
  }
}

export async function approveBookingInFirestore(
  bookingId: string,
  adminEmail: string
): Promise<void> {
  const path = `${BOOKINGS_COLLECTION}/${bookingId}`;
  try {
    await updateDoc(doc(db, BOOKINGS_COLLECTION, bookingId), {
      status: 'approved',
      updatedBy: adminEmail.slice(0, 160),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateBookingInFirestore(
  bookingId: string,
  data: Omit<Booking, 'id'>,
  adminEmail: string
): Promise<void> {
  const path = `${BOOKINGS_COLLECTION}/${bookingId}`;
  try {
    const clean = sanitizeBookingPayload(data);
    await updateDoc(doc(db, BOOKINGS_COLLECTION, bookingId), {
      ...clean,
      updatedBy: adminEmail.slice(0, 160),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBookingInFirestore(bookingId: string): Promise<void> {
  const path = `${BOOKINGS_COLLECTION}/${bookingId}`;
  try {
    await deleteDoc(doc(db, BOOKINGS_COLLECTION, bookingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function migrateLocalBookingsToFirestore(
  storageKey: string,
  currentRemoteBookings: Booking[]
): Promise<number> {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) return 0;
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.removeItem(storageKey);
      return 0;
    }

    if (currentRemoteBookings.length > 0) {
      localStorage.removeItem(storageKey);
      return 0;
    }

    const batch = writeBatch(db);
    let count = 0;

    for (const raw of parsed as Array<Record<string, unknown>>) {
      const migratedDate = isValidDateStr(raw?.date)
        ? raw.date
        : migrateLegacyDayIndexToDate(raw?.dayIndex);
      if (!migratedDate || !isWeekday(migratedDate) || typeof raw?.roomId !== 'string') {
        continue;
      }
      const rawId = String(raw.id ?? `b_${Date.now()}_${count}`).replace(/[^a-zA-Z0-9_-]/g, '_');
      const clean = sanitizeBookingPayload({
        roomId: raw.roomId,
        date: migratedDate,
        startHour: Number(raw.startHour),
        endHour: Number(raw.endHour),
        title: String(raw.title ?? 'Meeting'),
        requestor: String(raw.requestor ?? 'CEVA Staff'),
        email: '',
        status: raw.status === 'approved' ? 'approved' : 'pending',
      });

      const docRef = doc(db, BOOKINGS_COLLECTION, rawId.slice(0, 128));
      batch.set(docRef, {
        ...clean,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      count += 1;
    }

    if (count > 0) {
      await batch.commit();
    }
    localStorage.removeItem(storageKey);
    return count;
  } catch {
    return 0;
  }
}
