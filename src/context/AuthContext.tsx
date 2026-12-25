import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  EmailAuthProvider,
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  setAuthSessionPersistence,
} from '../lib/firebase';
import {
  checkInDailyAttendance,
  ensureStarterCurriculumSeededIfEmpty,
  fetchUserClassProgress,
  savePersonalNote,
  saveUserClassProgress,
  toggleStudyPlanComplete,
} from '../services/firestoreService';
import { academicYearToClassId, classIdToAcademicYear, isJuniorClass } from '../services/studyExtrasService';
import { clearOfflineQueueIds, getOfflineQueue } from '../services/offlineSyncService';
import {
  AcademicClassId,
  AcademicYear,
  AccountRole,
  AdminRoleType,
  EducationBoard,
  HscGroupId,
  UserProfile,
} from '../types';

export const BOOTSTRAPPED_ADMIN_EMAILS = [
  'rahihumaun369@gmail.com',
  'humaunrahi07@gmail.com',
] as const;

export function isBootstrappedAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return BOOTSTRAPPED_ADMIN_EMAILS.includes(
    normalized as (typeof BOOTSTRAPPED_ADMIN_EMAILS)[number]
  );
}

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  adminRole: AdminRoleType | null;
  authReady: boolean;
  isEmailVerified: boolean;
  signInWithGoogle: (rememberMe?: boolean) => Promise<void>;
  registerWithEmail: (input: {
    fullName: string;
    email: string;
    password: string;
    phoneNumber?: string;
    collegeName?: string;
    educationBoard?: EducationBoard;
    academicYear?: AcademicYear;
    sessionYear?: string;
    groupId?: HscGroupId;
    accountRole?: AccountRole;
    referredBy?: string;
  }) => Promise<{ verificationSent: boolean }>;
  loginWithEmail: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshUserStatus: () => Promise<void>;
  logout: () => Promise<void>;
  saveUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  flushPendingOfflineSync: () => Promise<number>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function deriveReferralCode(uid: string): string {
  return `RH${uid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase()}`;
}

function deriveParentLinkCode(uid: string): string {
  return `PRN-${uid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase()}`;
}

function sanitizeProfileInput(input: Partial<UserProfile>, uid?: string) {
  let classId: AcademicClassId =
    input.classId ||
    (input.academicYear ? academicYearToClassId(input.academicYear) : 'hsc-1st') as AcademicClassId;
  if ((classId as string) === 'all') classId = 'hsc-1st';

  const academicYear = input.academicYear || classIdToAcademicYear(classId);
  let groupId: HscGroupId = input.groupId || (isJuniorClass(classId) ? 'general' : 'science');
  if (isJuniorClass(classId)) {
    groupId = 'general';
  } else if (groupId === 'general') {
    groupId = 'science';
  }

  return {
    fullName: (input.fullName || 'Student').trim().slice(0, 120),
    phoneNumber: (input.phoneNumber || '').trim().slice(0, 24),
    collegeName: (input.collegeName || '').trim().slice(0, 160),
    photoURL: (input.photoURL || '').trim().slice(0, 500),
    educationBoard: input.educationBoard || 'Dhaka',
    classId,
    academicYear,
    sessionYear: (input.sessionYear || new Date().getFullYear().toString()).trim().slice(0, 24),
    groupId,
    selectedSubjectIds: Array.isArray(input.selectedSubjectIds)
      ? input.selectedSubjectIds.slice(0, 15)
      : [],
    dailyTargetMinutes:
      typeof input.dailyTargetMinutes === 'number'
        ? Math.min(600, Math.max(5, Math.round(input.dailyTargetMinutes)))
        : 30,
    lowDataMode: Boolean(input.lowDataMode),
    accountRole: (input.accountRole || 'student') as AccountRole,
    referralCode: (input.referralCode || (uid ? deriveReferralCode(uid) : '')).slice(0, 24),
    referredBy: (input.referredBy || '').trim().slice(0, 24),
    parentLinkCode: (input.parentLinkCode || (uid ? deriveParentLinkCode(uid) : '')).slice(0, 24),
    linkedStudentUid: (input.linkedStudentUid || '').trim().slice(0, 128),
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [adminRole, setAdminRole] = useState<AdminRoleType | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const isRegisteringRef = useRef(false);
  const inFlightLoadRef = useRef<Map<string, Promise<void>>>(new Map());

  const flushPendingOfflineSync = async (): Promise<number> => {
    if (!auth.currentUser || (typeof navigator !== 'undefined' && !navigator.onLine)) return 0;
    const queue = getOfflineQueue();
    if (queue.length === 0) return 0;
    const syncedIds: string[] = [];
    for (const item of queue) {
      try {
        if (item.type === 'attendance_checkin') {
          await checkInDailyAttendance({
            userId: auth.currentUser.uid,
            classId: String(item.payload.classId || 'hsc-1st'),
            minutesLogged: Number(item.payload.minutesLogged || 15),
            checkInNote: String(item.payload.checkInNote || 'Synced from offline mode'),
          });
          syncedIds.push(item.id);
        } else if (item.type === 'study_plan_toggle' && item.payload.planId) {
          await toggleStudyPlanComplete(String(item.payload.planId), Boolean(item.payload.isCompleted));
          syncedIds.push(item.id);
        } else if (item.type === 'note_create' && item.payload.title) {
          await savePersonalNote({
            userId: auth.currentUser.uid,
            classId: String(item.payload.classId || 'hsc-1st'),
            subjectId: String(item.payload.subjectId || ''),
            noteType: item.payload.noteType === 'mistake' ? 'mistake' : 'note',
            title: String(item.payload.title),
            content: String(item.payload.content || ''),
          });
          syncedIds.push(item.id);
        }
      } catch {
        // Keep failed item for next sync attempt
      }
    }
    if (syncedIds.length > 0) {
      clearOfflineQueueIds(syncedIds);
    }
    return syncedIds.length;
  };

  const loadUserRecordsInternal = async (user: User) => {
    const userPath = `users/${user.uid}`;
    const userDocRef = doc(db, 'users', user.uid);
    try {
      const snap = await getDoc(userDocRef);
      if (snap.exists()) {
        const data = snap.data();
        const resolvedClassId = (data.classId ||
          academicYearToClassId(data.academicYear || 'Class 10')) as AcademicClassId;
        setProfile({
          uid: data.uid,
          fullName: data.fullName,
          email: data.email,
          phoneNumber: data.phoneNumber || '',
          photoURL: data.photoURL || '',
          collegeName: data.collegeName || '',
          educationBoard: data.educationBoard,
          classId: (resolvedClassId as string) === 'all' ? 'class-10' : resolvedClassId,
          academicYear: data.academicYear || classIdToAcademicYear(resolvedClassId),
          sessionYear: data.sessionYear || '',
          groupId: data.groupId || (isJuniorClass(resolvedClassId) ? 'general' : 'science'),
          classLocked: data.classLocked === false ? false : Boolean(data.classLocked ?? true),
          selectedSubjectIds: Array.isArray(data.selectedSubjectIds)
            ? data.selectedSubjectIds
            : [],
          dailyTargetMinutes: data.dailyTargetMinutes ?? 30,
          lowDataMode: Boolean(data.lowDataMode),
          accountRole: data.accountRole || 'student',
          referralCode: data.referralCode || deriveReferralCode(user.uid),
          referredBy: data.referredBy || '',
          parentLinkCode: data.parentLinkCode || deriveParentLinkCode(user.uid),
          linkedStudentUid: data.linkedStudentUid || '',
          status: data.status || 'active',
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : '',
          updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : '',
        });
      } else if (user.email) {
        const defaultName = (user.displayName || user.email.split('@')[0] || 'Student')
          .trim()
          .slice(0, 120);
        const refCode = deriveReferralCode(user.uid);
        const pLinkCode = deriveParentLinkCode(user.uid);
        try {
          await setDoc(userDocRef, {
            uid: user.uid,
            fullName: defaultName.length >= 2 ? defaultName : 'RH Learn Student',
            email: user.email.slice(0, 180),
            phoneNumber: '',
            photoURL: (user.photoURL || '').slice(0, 500),
            collegeName: '',
            educationBoard: 'Dhaka',
            classId: 'class-10',
            academicYear: 'Class 10',
            sessionYear: String(new Date().getFullYear()),
            groupId: 'science',
            classLocked: false,
            selectedSubjectIds: [],
            dailyTargetMinutes: 30,
            lowDataMode: false,
            accountRole: 'student',
            referralCode: refCode,
            referredBy: '',
            parentLinkCode: pLinkCode,
            linkedStudentUid: '',
            status: 'active',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (createErr) {
          // If a parallel caller created the doc milliseconds earlier, read it cleanly
          const retrySnap = await getDoc(userDocRef).catch(() => null);
          if (!retrySnap?.exists()) {
            throw createErr;
          }
        }
        const created = await getDoc(userDocRef);
        if (created.exists()) {
          const d = created.data();
          setProfile({
            uid: d.uid,
            fullName: d.fullName,
            email: d.email,
            phoneNumber: d.phoneNumber || '',
            photoURL: d.photoURL || '',
            collegeName: d.collegeName || '',
            educationBoard: d.educationBoard,
            classId: d.classId || 'class-10',
            academicYear: d.academicYear || 'Class 10',
            sessionYear: d.sessionYear || '',
            groupId: d.groupId || 'science',
            classLocked: d.classLocked === false ? false : Boolean(d.classLocked ?? true),
            selectedSubjectIds: Array.isArray(d.selectedSubjectIds) ? d.selectedSubjectIds : [],
            dailyTargetMinutes: d.dailyTargetMinutes ?? 30,
            lowDataMode: Boolean(d.lowDataMode),
            accountRole: d.accountRole || 'student',
            referralCode: d.referralCode || refCode,
            referredBy: d.referredBy || '',
            parentLinkCode: d.parentLinkCode || pLinkCode,
            linkedStudentUid: d.linkedStudentUid || '',
            status: d.status || 'active',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      } else {
        setProfile(null);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }

    const refreshVerifiedClaim = async (): Promise<boolean> => {
      try {
        const tokenRes = await user.getIdTokenResult();
        if (tokenRes?.claims?.email_verified) return true;
        if (user.emailVerified) {
          await user.getIdToken(true);
          const refreshed = await user.getIdTokenResult();
          return Boolean(refreshed?.claims?.email_verified);
        }
      } catch {
        // Ignore token refresh errors
      }
      return false;
    };

    if (user.emailVerified && isBootstrappedAdminEmail(user.email)) {
      setAdminRole('super_admin');
      void refreshVerifiedClaim().then((hasClaim) => {
        if (hasClaim) {
          void ensureStarterCurriculumSeededIfEmpty({ uid: user.uid, email: user.email || '' });
        }
      });
      return;
    }

    if (user.emailVerified) {
      try {
        const roleSnap = await getDoc(doc(db, 'admin_roles', user.uid));
        if (roleSnap.exists()) {
          const role = (roleSnap.data().role as AdminRoleType) || null;
          setAdminRole(role);
          if (role === 'super_admin' || role === 'admin') {
            void refreshVerifiedClaim().then((hasClaim) => {
              if (hasClaim) {
                void ensureStarterCurriculumSeededIfEmpty({ uid: user.uid, email: user.email || '' });
              }
            });
          }
        } else {
          setAdminRole(null);
        }
      } catch {
        setAdminRole(null);
      }
    } else {
      setAdminRole(null);
    }
  };

  const loadUserRecords = async (user: User): Promise<void> => {
    const existingPromise = inFlightLoadRef.current.get(user.uid);
    if (existingPromise) {
      return existingPromise;
    }
    const promise = loadUserRecordsInternal(user).finally(() => {
      inFlightLoadRef.current.delete(user.uid);
    });
    inFlightLoadRef.current.set(user.uid, promise);
    return promise;
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        if (isRegisteringRef.current) {
          // registerWithEmail writes the initial user profile and loads records directly.
          return;
        }
        try {
          await loadUserRecords(user);
          void flushPendingOfflineSync();
        } catch (e) {
          console.error(e);
        }
      } else {
        setProfile(null);
        setAdminRole(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const handleOnline = () => {
      void flushPendingOfflineSync();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  const signInWithGoogle = async (rememberMe = true) => {
    await setAuthSessionPersistence(rememberMe);
    const cred = await signInWithPopup(auth, googleProvider);
    await loadUserRecords(cred.user);
  };

  const registerWithEmail: AuthContextValue['registerWithEmail'] = async (input) => {
    isRegisteringRef.current = true;
    try {
      await setAuthSessionPersistence(true);
      const cred = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password);
      try {
        await updateProfile(cred.user, { displayName: input.fullName.trim().slice(0, 120) });
      } catch {
        // Non-fatal
      }

      const sanitized = sanitizeProfileInput(
        {
          academicYear: input.academicYear || 'Class 10',
          groupId: input.groupId || 'science',
          educationBoard: input.educationBoard || 'Dhaka',
          ...input,
          accountRole: 'student',
        },
        cred.user.uid
      );
      const userEmail = (cred.user.email || input.email.trim()).slice(0, 180);
      await setDoc(doc(db, 'users', cred.user.uid), {
        uid: cred.user.uid,
        fullName: sanitized.fullName,
        email: userEmail,
        phoneNumber: sanitized.phoneNumber,
        photoURL: '',
        collegeName: sanitized.collegeName,
        educationBoard: sanitized.educationBoard,
        classId: sanitized.classId,
        academicYear: sanitized.academicYear,
        sessionYear: sanitized.sessionYear,
        groupId: sanitized.groupId,
        classLocked: true,
        selectedSubjectIds: [],
        dailyTargetMinutes: 30,
        lowDataMode: false,
        accountRole: 'student',
        referralCode: sanitized.referralCode,
        referredBy: sanitized.referredBy,
        parentLinkCode: sanitized.parentLinkCode,
        linkedStudentUid: '',
        status: 'active',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await saveUserClassProgress({
        userId: cred.user.uid,
        classId: sanitized.classId,
        groupId: sanitized.groupId,
        selectedSubjectIds: [],
      }).catch(() => {});

      let verificationSent = false;
      try {
        await sendEmailVerification(cred.user);
        verificationSent = true;
      } catch {
        verificationSent = false;
      }

      await loadUserRecords(cred.user);
      setAuthReady(true);
      return { verificationSent };
    } finally {
      isRegisteringRef.current = false;
    }
  };

  const loginWithEmail = async (email: string, password: string, rememberMe = true) => {
    await setAuthSessionPersistence(rememberMe);
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    await loadUserRecords(cred.user);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    const user = auth.currentUser;
    if (!user || !user.email) {
      throw new Error('Authentication required');
    }
    const cred = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, cred);
    await updatePassword(user, newPassword);
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const refreshUserStatus = async () => {
    if (!auth.currentUser) return;
    await reload(auth.currentUser);
    const refreshed = auth.currentUser;
    setFirebaseUser(refreshed);
    if (refreshed.emailVerified) {
      const pendingRaw = window.localStorage.getItem(`rh_pending_profile_${refreshed.uid}`);
      if (pendingRaw) {
        try {
          const parsed = JSON.parse(pendingRaw);
          const sanitized = sanitizeProfileInput(parsed, refreshed.uid);
          await setDoc(doc(db, 'users', refreshed.uid), {
            uid: refreshed.uid,
            fullName: sanitized.fullName,
            email: (refreshed.email || '').slice(0, 180),
            photoURL: '',
            collegeName: sanitized.collegeName,
            educationBoard: sanitized.educationBoard,
            classId: sanitized.classId,
            academicYear: sanitized.academicYear,
            sessionYear: sanitized.sessionYear,
            groupId: sanitized.groupId,
            classLocked: true,
            selectedSubjectIds: [],
            dailyTargetMinutes: 30,
            lowDataMode: false,
            accountRole: sanitized.accountRole,
            referralCode: sanitized.referralCode,
            referredBy: sanitized.referredBy,
            parentLinkCode: sanitized.parentLinkCode,
            linkedStudentUid: '',
            status: 'active',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          window.localStorage.removeItem(`rh_pending_profile_${refreshed.uid}`);
        } catch (err) {
          console.error('Failed to sync pending profile:', err);
        }
      }
      await loadUserRecords(refreshed);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setProfile(null);
    setAdminRole(null);
  };

  const saveUserProfile = async (updates: Partial<UserProfile>) => {
    if (!auth.currentUser) {
      throw new Error('Authentication required');
    }
    const uid = auth.currentUser.uid;
    const prevClassId =
      profile?.classId ||
      (academicYearToClassId(profile?.academicYear || 'HSC 1st Year') as AcademicClassId);

    const isCurrentlyLocked = profile ? profile.classLocked !== false : false;
    const effectiveUpdates: Partial<UserProfile> = isCurrentlyLocked
      ? {
          ...updates,
          classId: profile?.classId,
          academicYear: profile?.academicYear,
          groupId: profile?.groupId,
          classLocked: true,
        }
      : {
          ...updates,
          classLocked: updates.classLocked ?? false,
        };

    const nextSanitized = sanitizeProfileInput(
      {
        ...profile,
        ...effectiveUpdates,
      },
      uid
    );
    const nextClassLocked = isCurrentlyLocked ? true : Boolean(effectiveUpdates.classLocked);

    let restoredSubjectIds = nextSanitized.selectedSubjectIds;

    // Preserve per-class progress & selected subjects when switching Class 6-12 (first-time unlock only)
    if (profile && nextSanitized.classId !== prevClassId && (prevClassId as string) !== 'all') {
      await saveUserClassProgress({
        userId: uid,
        classId: prevClassId,
        groupId: profile.groupId || 'science',
        selectedSubjectIds: profile.selectedSubjectIds || [],
      });
      const savedTargetClass = await fetchUserClassProgress(uid, nextSanitized.classId);
      if (savedTargetClass && !updates.selectedSubjectIds) {
        restoredSubjectIds = savedTargetClass.selectedSubjectIds;
      } else if (!updates.selectedSubjectIds) {
        restoredSubjectIds = [];
      }
    }

    const path = `users/${uid}`;
    try {
      const safeRole: AccountRole =
        profile?.accountRole === 'teacher'
          ? 'teacher'
          : nextSanitized.accountRole === 'parent'
          ? 'parent'
          : 'student';

      await updateDoc(doc(db, 'users', uid), {
        fullName: nextSanitized.fullName,
        phoneNumber: nextSanitized.phoneNumber,
        photoURL: nextSanitized.photoURL,
        collegeName: nextSanitized.collegeName,
        educationBoard: nextSanitized.educationBoard,
        classId: nextSanitized.classId,
        academicYear: nextSanitized.academicYear,
        sessionYear: nextSanitized.sessionYear,
        groupId: nextSanitized.groupId,
        classLocked: nextClassLocked,
        selectedSubjectIds: restoredSubjectIds,
        dailyTargetMinutes: nextSanitized.dailyTargetMinutes,
        lowDataMode: nextSanitized.lowDataMode,
        accountRole: safeRole,
        referralCode: nextSanitized.referralCode,
        referredBy: nextSanitized.referredBy,
        parentLinkCode: nextSanitized.parentLinkCode,
        linkedStudentUid: nextSanitized.linkedStudentUid,
        updatedAt: serverTimestamp(),
      });
      await saveUserClassProgress({
        userId: uid,
        classId: nextSanitized.classId,
        groupId: nextSanitized.groupId,
        selectedSubjectIds: restoredSubjectIds,
      });
      await loadUserRecords(auth.currentUser);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        adminRole,
        authReady,
        isEmailVerified: Boolean(firebaseUser?.emailVerified),
        signInWithGoogle,
        registerWithEmail,
        loginWithEmail,
        resetPassword,
        changePassword,
        resendVerificationEmail,
        refreshUserStatus,
        logout,
        saveUserProfile,
        flushPendingOfflineSync,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
