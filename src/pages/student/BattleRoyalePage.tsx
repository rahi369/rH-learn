import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Flame,
  LogOut,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Swords,
  Timer,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { AskAiModal, AskAiContextPayload } from '../../components/AskAiModal';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { HSC_CHAPTERS_PACK, HSC_SUBJECTS_PACK } from '../../data/hscCurriculumPack';
import {
  ALL_CLASS_OPTIONS,
  SCHOOL_CHAPTERS_PACK,
  SCHOOL_SUBJECTS_PACK,
} from '../../data/schoolCurriculumPack';
import { EXTRA_CURRICULUM_CHAPTERS } from '../../data/tenYearBoardMcqPack';
import { getExpandedMcqsPack } from '../../data/chapterBankExpansion';
import {
  fetchCustomExamResults,
  fetchLeaderboard,
  saveCustomExamResult,
} from '../../services/firestoreService';
import { syncDailyStreakAndNotifications } from '../../services/streakNotificationService';
import {
  academicYearToClassId,
  isJuniorClass,
  matchesStudentClassAndGroup,
} from '../../services/studyExtrasService';
import { BattleRoomState, BattleRoomSummary, CustomExamRecord, LeaderboardProfile } from '../../types';

const ALL_BATTLE_SUBJECTS = [...SCHOOL_SUBJECTS_PACK, ...HSC_SUBJECTS_PACK];
const ALL_BATTLE_CHAPTERS = [
  ...SCHOOL_CHAPTERS_PACK,
  ...HSC_CHAPTERS_PACK,
  ...EXTRA_CURRICULUM_CHAPTERS,
];
const ALL_BATTLE_MCQS = getExpandedMcqsPack();

function getGuestPlayerId(): string {
  const key = 'rh_battle_guest_id';
  const existing = sessionStorage.getItem(key);
  if (existing) return existing;
  const fresh = `guest_${Math.random().toString(36).slice(2, 10)}`;
  sessionStorage.setItem(key, fresh);
  return fresh;
}

export function BattleRoyalePage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const playerId = useMemo(
    () => firebaseUser?.uid || getGuestPlayerId(),
    [firebaseUser?.uid]
  );

  const [displayName, setDisplayName] = useState(
    profile?.fullName || t('এইচএসসি শিক্ষার্থী', 'HSC Competitor')
  );
  useEffect(() => {
    if (profile?.fullName) {
      setDisplayName(profile.fullName);
    }
  }, [profile?.fullName]);

  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [wsError, setWsError] = useState<string | null>(null);
  const [lobbyRooms, setLobbyRooms] = useState<BattleRoomSummary[]>([]);
  const [room, setRoom] = useState<BattleRoomState | null>(null);

  // Room creation controls
  const [mode, setMode] = useState<'duel' | 'royale'>('royale');
  const [subjectId, setSubjectId] = useState('all');
  const [chapterId, setChapterId] = useState('all');
  const [difficulty, setDifficulty] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [isPublic, setIsPublic] = useState(true);
  const [questionCount, setQuestionCount] = useState(5);
  const [secondsPerQuestion, setSecondsPerQuestion] = useState(15);
  const [useAi, setUseAi] = useState(false);
  const [creatingRoom, setCreatingRoom] = useState(false);

  // Join controls
  const [joinCode, setJoinCode] = useState((searchParams.get('room') || '').toUpperCase());
  const [copiedType, setCopiedType] = useState<'code' | 'link' | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [aiModalPayload, setAiModalPayload] = useState<AskAiContextPayload | null>(null);

  // Save finished battle to Firestore once
  const savedFinishedRoomRef = useRef<string | null>(null);
  const [savedXpBanner, setSavedXpBanner] = useState<number | null>(null);
  const [battleHistory, setBattleHistory] = useState<CustomExamRecord[]>([]);
  const [battleStandings, setBattleStandings] = useState<LeaderboardProfile[]>([]);

  const studentClassId = profile ? profile.classId || academicYearToClassId(profile.academicYear) : 'all';
  const studentGroupId = profile
    ? isJuniorClass(studentClassId)
      ? 'general'
      : profile.groupId || 'science'
    : 'all';

  const availableSubjects = useMemo(() => {
    if (!profile) return ALL_BATTLE_SUBJECTS;
    return ALL_BATTLE_SUBJECTS.filter((s) =>
      matchesStudentClassAndGroup(s, studentClassId, studentGroupId, false)
    );
  }, [profile, studentClassId, studentGroupId]);

  const curatedCountBySubject = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of ALL_BATTLE_MCQS) {
      map.set(q.subjectId, (map.get(q.subjectId) || 0) + 1);
    }
    return map;
  }, []);

  const availableChapters = useMemo(() => {
    if (subjectId === 'all') return [];
    return ALL_BATTLE_CHAPTERS.filter((c) => c.subjectId === subjectId).sort((a, b) => a.order - b.order);
  }, [subjectId]);

  useEffect(() => {
    setChapterId('all');
  }, [subjectId]);

  useEffect(() => {
    if (subjectId !== 'all' && !availableSubjects.some((s) => s.id === subjectId)) {
      setSubjectId('all');
    }
  }, [subjectId, availableSubjects]);

  useEffect(() => {
    if (subjectId !== 'all' && (curatedCountBySubject.get(subjectId) || 0) === 0) {
      setUseAi(true);
    }
  }, [subjectId, curatedCountBySubject]);

  useEffect(() => {
    let active = true;
    fetchLeaderboard(25)
      .then((list) => {
        if (!active) return;
        const filtered = profile
          ? list.filter((e) => {
              const eClass = e.classId || academicYearToClassId(e.academicYear);
              if (studentClassId !== 'all' && eClass !== studentClassId) return false;
              if (!isJuniorClass(studentClassId) && studentGroupId !== 'all' && e.groupId && e.groupId !== studentGroupId) {
                return false;
              }
              return true;
            })
          : list;
        setBattleStandings(filtered.slice(0, 5));
      })
      .catch(() => {});

    if (!firebaseUser) {
      setBattleHistory([]);
      return () => {
        active = false;
      };
    }
    fetchCustomExamResults(firebaseUser.uid)
      .then((list) => {
        if (active) {
          setBattleHistory(list.filter((item) => item.sourceMode === 'battle').slice(0, 6));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [firebaseUser, profile, savedXpBanner, studentClassId, studentGroupId]);

  const visibleLobbyRooms = useMemo(() => {
    if (!profile) return lobbyRooms;
    return lobbyRooms.filter(
      (lr) => !lr.classId || lr.classId === 'all' || lr.classId === studentClassId
    );
  }, [lobbyRooms, profile, studentClassId]);

  const sendWs = useCallback((type: string, payload: Record<string, unknown> = {}) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      setWsError(t('রিয়েল-টাইম সার্ভারের সাথে সংযোগ বিচ্ছিন্ন। পুনরায় চেষ্টা করুন।', 'Disconnected from battle server. Please reconnect.'));
      return false;
    }
    ws.send(JSON.stringify({ type, payload }));
    return true;
  }, [t]);

  const connectSocket = useCallback(() => {
    if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
      return;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${proto}//${window.location.host}/ws/battle`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      setWsError(null);
      ws.send(JSON.stringify({ type: 'lobby:subscribe', payload: {} }));

      const roomParam = searchParams.get('room')?.trim().toUpperCase();
      if (roomParam && roomParam.length >= 4) {
        ws.send(
          JSON.stringify({
            type: 'room:join',
            payload: {
              roomCode: roomParam,
              playerId,
              displayName: profile?.fullName || displayName,
              collegeName: profile?.collegeName || '',
            },
          })
        );
      }
    };

    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(String(evt.data));
        if (msg.type === 'lobby:list') {
          setLobbyRooms(Array.isArray(msg.rooms) ? msg.rooms : []);
        } else if (msg.type === 'room:state') {
          setCreatingRoom(false);
          setWsError(null);
          setRoom(msg.state as BattleRoomState);
        } else if (msg.type === 'room:error') {
          setCreatingRoom(false);
          setWsError(String(msg.message || 'Battle room error'));
        }
      } catch {
        // Ignore malformed frame
      }
    };

    ws.onerror = () => {
      setWsError(t('ব্যাটল সার্ভারে সংযোগ পেতে সমস্যা হচ্ছে।', 'Unable to connect to live battle server.'));
    };

    ws.onclose = () => {
      setConnected(false);
      wsRef.current = null;
    };
  }, [displayName, playerId, profile?.collegeName, profile?.fullName, searchParams, t]);

  useEffect(() => {
    connectSocket();
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connectSocket]);

  // Reset local selected option whenever question changes
  useEffect(() => {
    if (room?.status === 'question') {
      setSelectedOption(null);
    }
  }, [room?.currentIndex, room?.status]);

  // Live countdown ticker during countdown / question / reveal
  useEffect(() => {
    if (!room?.deadlineMs) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 100);
    return () => window.clearInterval(id);
  }, [room?.deadlineMs, room?.status, room?.currentIndex]);

  // Persist finished battle result & XP to Firestore for signed-in students
  useEffect(() => {
    if (!room || room.status !== 'finished' || !firebaseUser) return;
    if (savedFinishedRoomRef.current === room.roomCode) return;
    const me = room.players.find((p) => p.playerId === playerId);
    if (!me) return;

    savedFinishedRoomRef.current = room.roomCode;
    const myRank = room.players.findIndex((p) => p.playerId === playerId) + 1;
    const xpEarned = Math.max(15, me.correctCount * 15 + (myRank === 1 ? 30 : 10));
    const wrongCount = Math.max(0, room.questionCount - me.correctCount);

    void saveCustomExamResult({
      userId: firebaseUser.uid,
      title: room.title,
      subjectId: room.subjectId,
      sourceMode: 'battle',
      totalQuestions: room.questionCount,
      correctCount: me.correctCount,
      wrongCount,
      unansweredCount: 0,
      negativeMarkingPerWrong: 0,
      score: me.score,
      durationSeconds: room.questionCount * room.secondsPerQuestion,
      xpEarned,
    })
      .then(() => {
        setSavedXpBanner(xpEarned);
        void syncDailyStreakAndNotifications(firebaseUser.uid, profile?.fullName);
      })
      .catch((err) => console.warn('Battle score save skipped:', err));
  }, [firebaseUser, playerId, profile?.fullName, room]);

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    setWsError(null);
    setCreatingRoom(true);
    savedFinishedRoomRef.current = null;
    setSavedXpBanner(null);
    const chosenChapter = availableChapters.find((c) => c.id === chapterId);
    const ok = sendWs('room:create', {
      playerId,
      displayName: displayName.trim() || 'HSC Competitor',
      collegeName: profile?.collegeName || '',
      mode,
      subjectId,
      chapterId,
      chapterLabel: chosenChapter ? (lang === 'bn' ? chosenChapter.titleBn : chosenChapter.titleEn) : '',
      difficulty,
      classId: profile ? studentClassId : 'all',
      groupId: profile ? studentGroupId : 'all',
      classLabel: profile?.academicYear || '',
      questionCount,
      secondsPerQuestion,
      useAi,
      isPublic,
    });
    if (!ok) setCreatingRoom(false);
  };

  const handleJoinRoom = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (clean.length < 4) {
      setWsError(t('সঠিক ৬ অক্ষরের রুম কোড লিখুন।', 'Please enter a valid 6-character room code.'));
      return;
    }
    setWsError(null);
    savedFinishedRoomRef.current = null;
    setSavedXpBanner(null);
    sendWs('room:join', {
      roomCode: clean,
      playerId,
      displayName: displayName.trim() || 'HSC Competitor',
      collegeName: profile?.collegeName || '',
    });
  };

  const handleStartMatch = () => {
    if (!room) return;
    setWsError(null);
    sendWs('room:start', { roomCode: room.roomCode, playerId });
  };

  const handleLeaveRoom = () => {
    if (room) {
      sendWs('room:leave', { roomCode: room.roomCode, playerId });
    }
    setRoom(null);
    setWsError(null);
    setSavedXpBanner(null);
    if (searchParams.get('room')) {
      searchParams.delete('room');
      setSearchParams(searchParams);
    }
  };

  const handleSubmitAnswer = (optionIdx: number) => {
    if (!room || room.status !== 'question' || selectedOption !== null) return;
    setSelectedOption(optionIdx);
    sendWs('room:answer', {
      roomCode: room.roomCode,
      playerId,
      questionIndex: room.currentIndex,
      optionIndex: optionIdx,
    });
  };

  const handleCopyInvite = async (type: 'code' | 'link') => {
    if (!room) return;
    const text =
      type === 'code'
        ? room.roomCode
        : `${window.location.origin}/battle?room=${room.roomCode}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      window.setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Fallback ignored inside restricted iframes
    }
  };

  const remainingMs = room?.deadlineMs ? Math.max(0, room.deadlineMs - nowMs) : 0;
  const remainingSec = Math.ceil(remainingMs / 1000);
  const progressPct =
    room && room.status === 'question'
      ? Math.max(0, Math.min(100, (remainingMs / (room.secondsPerQuestion * 1000)) * 100))
      : 100;

  const isHost = room?.hostPlayerId === playerId;
  const connectedPlayerCount = room
    ? room.players.filter((p) => p.connected).length
    : 0;

  return (
    <StudentLayout
      title={t('ব্যাটল রয়্যাল ও ১v১ ডুয়েল', 'Battle Royale & 1v1 Duel')}
      subtitle={t(
        'বন্ধুদের সাথে রিয়েল-টাইমে বোর্ড ও AI প্রশ্নে লাইভ প্রতিযোগিতা — ১০০% ফ্রি',
        'Real-time multiplayer HSC quiz duels & group Battle Royale — 100% free'
      )}
    >
      <div className="space-y-6">
        {/* Connection & Error Banner */}
        {!connected && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-amber-800 dark:text-amber-200">
              {t('লাইভ মাল্টিপ্লেয়ার সার্ভারের সাথে সংযোগ বিচ্ছিন্ন রয়েছে।', 'Not currently connected to the live multiplayer server.')}
            </p>
            <button
              type="button"
              onClick={connectSocket}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[36px]"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('পুনরায় সংযুক্ত হোন', 'Reconnect')}</span>
            </button>
          </div>
        )}

        {wsError && (
          <div className="rounded-xl border border-red-600/25 bg-red-600/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {wsError}
          </div>
        )}

        {!room ? (
          /* ---------------- LOBBY VIEW ---------------- */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Create Room Panel */}
            <form
              onSubmit={handleCreateRoom}
              className="lg:col-span-7 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5"
            >
              <div className="flex items-center gap-2.5">
                <Swords className="w-5 h-5 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold">
                  {t('নতুন লাইভ ব্যাটল রুম তৈরি করুন', 'Create a Live Battle Room')}
                </h2>
              </div>

              {!firebaseUser && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5 text-[#202824]/75 dark:text-[#F2EFE9]/75">
                    {t('আপনার নাম (ডিসপ্লে নেম)', 'Your Display Name')}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={50}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  />
                </div>
              )}

              <div>
                <span className="block text-xs font-semibold mb-2 text-[#202824]/75 dark:text-[#F2EFE9]/75">
                  {t('খেলার মোড', 'Battle Mode')}
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMode('duel')}
                    className={`p-3.5 rounded-lg border text-left transition-colors ${
                      mode === 'duel'
                        ? 'border-[#203A32] bg-[#203A32]/10 dark:border-[#D8B878] dark:bg-[#D8B878]/15'
                        : 'border-[#202824]/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <p className="text-sm font-semibold">{t('১ বনাম ১ ডুয়েল', '1v1 Head-to-Head')}</p>
                    <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 mt-0.5">
                      {t('সর্বোচ্চ ২ জন শিক্ষার্থী', '2 players direct duel')}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('royale')}
                    className={`p-3.5 rounded-lg border text-left transition-colors ${
                      mode === 'royale'
                        ? 'border-[#203A32] bg-[#203A32]/10 dark:border-[#D8B878] dark:bg-[#D8B878]/15'
                        : 'border-[#202824]/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <p className="text-sm font-semibold">{t('ব্যাটল রয়্যাল', 'Battle Royale')}</p>
                    <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 mt-0.5">
                      {t('সর্বোচ্চ ১০ জনের লাইভ অ্যারেনা', 'Up to 10 live players')}
                    </p>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-[#202824]/75 dark:text-[#F2EFE9]/75">
                      {t('বিষয় নির্বাচন', 'Subject')}
                    </label>
                    {profile && (
                      <span className="text-[11px] font-semibold text-[#315B4D] dark:text-[#D8B878]">
                        {profile.academicYear}
                      </span>
                    )}
                  </div>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  >
                    <option value="all">
                      {profile
                        ? t(`${profile.academicYear} — সব বিষয় সমন্বিত`, `${profile.academicYear} — All My Subjects Mixed`)
                        : t('সকল ক্লাস ৬–১২ বিষয় সমন্বিত', 'All Class 6–12 Subjects Mixed')}
                    </option>
                    {profile ? (
                      availableSubjects.map((s) => {
                        const bankCount = curatedCountBySubject.get(s.id) || 0;
                        return (
                          <option key={s.id} value={s.id}>
                            {lang === 'bn' ? s.nameBn : s.nameEn}
                            {bankCount === 0 ? ' (AI)' : ''}
                          </option>
                        );
                      })
                    ) : (
                      ALL_CLASS_OPTIONS.map((cls) => {
                        const clsSubjects = ALL_BATTLE_SUBJECTS.filter((s) => s.classId === cls.id);
                        if (clsSubjects.length === 0) return null;
                        return (
                          <optgroup key={cls.id} label={lang === 'bn' ? cls.nameBn : cls.nameEn}>
                            {clsSubjects.map((s) => (
                              <option key={s.id} value={s.id}>
                                {lang === 'bn' ? s.nameBn : s.nameEn}
                              </option>
                            ))}
                          </optgroup>
                        );
                      })
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5 text-[#202824]/75 dark:text-[#F2EFE9]/75">
                    {t('অধ্যায় (ঐচ্ছিক)', 'Chapter (Optional)')}
                  </label>
                  <select
                    value={chapterId}
                    disabled={subjectId === 'all' || availableChapters.length === 0}
                    onChange={(e) => setChapterId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm disabled:opacity-55"
                  >
                    <option value="all">{t('সকল অধ্যায়', 'All Chapters')}</option>
                    {availableChapters.map((ch) => (
                      <option key={ch.id} value={ch.id}>
                        {ch.order}. {lang === 'bn' ? ch.titleBn : ch.titleEn}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5 text-[#202824]/75 dark:text-[#F2EFE9]/75">
                    {t('কঠিনতা স্তর', 'Difficulty')}
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as 'all' | 'easy' | 'medium' | 'hard')}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  >
                    <option value="all">{t('মিশ্র (সব স্তর)', 'Mixed (All Levels)')}</option>
                    <option value="easy">{t('সহজ (Easy)', 'Easy')}</option>
                    <option value="medium">{t('মাঝারি (Medium)', 'Medium')}</option>
                    <option value="hard">{t('কঠিন (Hard)', 'Hard')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5 text-[#202824]/75 dark:text-[#F2EFE9]/75">
                    {t('প্রশ্নের সংখ্যা', 'Questions')}
                  </label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  >
                    <option value={5}>{t('৫টি প্রশ্ন (দ্রুত)', '5 Questions (Quick)')}</option>
                    <option value={8}>{t('৮টি প্রশ্ন (স্ট্যান্ডার্ড)', '8 Questions (Standard)')}</option>
                    <option value={10}>{t('১০টি প্রশ্ন (ম্যারাথন)', '10 Questions (Extended)')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1.5 text-[#202824]/75 dark:text-[#F2EFE9]/75">
                    {t('প্রতি প্রশ্নে সময়', 'Time per Question')}
                  </label>
                  <select
                    value={secondsPerQuestion}
                    onChange={(e) => setSecondsPerQuestion(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  >
                    <option value={15}>{t('১৫ সেকেন্ড (ফাস্ট)', '15 Seconds (Fast)')}</option>
                    <option value={20}>{t('২০ সেকেন্ড (স্ট্যান্ডার্ড)', '20 Seconds (Standard)')}</option>
                    <option value={25}>{t('২৫ সেকেন্ড (চিন্তাশীল)', '25 Seconds (Relaxed)')}</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <span className="block text-xs font-semibold mb-1.5 text-[#202824]/75 dark:text-[#F2EFE9]/75">
                    {t('রুমের ধরন (পাবলিক / প্রাইভেট)', 'Room Visibility')}
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setIsPublic(true)}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        isPublic
                          ? 'border-[#203A32] bg-[#203A32]/10 dark:border-[#D8B878] dark:bg-[#D8B878]/15'
                          : 'border-[#202824]/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <p className="text-xs font-semibold">{t('পাবলিক রুম', 'Public Arena')}</p>
                      <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65 mt-0.5">
                        {t('লবিতে সবাই দেখতে ও যোগ দিতে পারবে', 'Listed in open lobby for anyone to join')}
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsPublic(false)}
                      className={`p-3 rounded-lg border text-left transition-colors ${
                        !isPublic
                          ? 'border-[#203A32] bg-[#203A32]/10 dark:border-[#D8B878] dark:bg-[#D8B878]/15'
                          : 'border-[#202824]/15 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <p className="text-xs font-semibold">{t('প্রাইভেট রুম (কোড-ভিত্তিক)', 'Private Room (Invite Only)')}</p>
                      <p className="text-[11px] text-[#202824]/65 dark:text-[#F2EFE9]/65 mt-0.5">
                        {t('শুধু রুম কোড বা লিংকে প্রবেশ করা যাবে', 'Hidden from lobby — join by code or link')}
                      </p>
                    </button>
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-3 p-3.5 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/70 dark:bg-[#101714]/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useAi}
                  onChange={(e) => setUseAi(e.target.checked)}
                  className="w-4 h-4 accent-[#203A32]"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                    <span>{t('তাজা AI প্রশ্ন দিয়ে ব্যাটল করুন', 'Generate Fresh AI Questions')}</span>
                  </p>
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                    {t('বন্ধ রাখলে তাৎক্ষণিকভাবে যাচাইকৃত বোর্ড প্রশ্নব্যাংক থেকে প্রশ্ন নেওয়া হবে।', 'Unchecked uses instant verified HSC board question bank.')}
                  </p>
                </div>
              </label>

              <button
                type="submit"
                disabled={!connected || creatingRoom}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] font-semibold text-sm min-h-[44px] disabled:opacity-50"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>
                  {creatingRoom
                    ? t('রুম প্রস্তুত হচ্ছে...', 'Preparing Arena...')
                    : t('ব্যাটল রুম তৈরি করুন', 'Create Battle Room')}
                </span>
              </button>
            </form>

            {/* Join by Code & Live Open Rooms */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
                <h2 className="font-display text-base font-bold">
                  {t('কোড দিয়ে রুমে যোগ দিন', 'Join with Room Code')}
                </h2>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={8}
                    placeholder={t('যেমন: AB7K9P', 'e.g. AB7K9P')}
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] font-mono uppercase tracking-wider text-sm"
                  />
                  <button
                    type="button"
                    disabled={!connected}
                    onClick={() => handleJoinRoom(joinCode)}
                    className="px-4 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold whitespace-nowrap min-h-[42px] disabled:opacity-50"
                  >
                    {t('যোগ দিন', 'Join')}
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                    <span>{t('চলমান ওপেন রুম', 'Live Open Rooms')}</span>
                  </h2>
                  <span className="font-mono text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60 tabular-nums">
                    {visibleLobbyRooms.length}
                  </span>
                </div>

                {visibleLobbyRooms.length === 0 ? (
                  <div className="p-4 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] text-xs text-[#202824]/70 dark:text-[#F2EFE9]/70 space-y-2">
                    <p>
                      {t(
                        'এই মুহূর্তে কোনো ওপেন রুম অপেক্ষমাণ নেই। বাম পাশ থেকে একটি নতুন রুম তৈরি করে বন্ধুদের আমন্ত্রণ জানান!',
                        'No public battle rooms are waiting right now. Create one on the left and share the room code with a friend!'
                      )}
                    </p>
                    <Link
                      to="/rapid-practice"
                      className="inline-flex items-center gap-1 font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('একাকী দ্রুত প্র্যাকটিস করতে চান?', 'Or try Solo Rapid Practice')}</span>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visibleLobbyRooms.map((lr) => (
                      <div
                        key={lr.roomCode}
                        className="p-3.5 rounded-lg border border-[#202824]/10 dark:border-white/10 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{lr.title}</p>
                          <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 truncate">
                            {lr.hostName} · {lr.playerCount}/{lr.maxPlayers} · {lr.questionCount}Q ·{' '}
                            <span className="font-mono">{lr.roomCode}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={lr.status !== 'waiting' || lr.playerCount >= lr.maxPlayers}
                          onClick={() => handleJoinRoom(lr.roomCode)}
                          className="px-3.5 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold shrink-0 disabled:opacity-40"
                        >
                          {lr.status === 'waiting' ? t('প্রবেশ', 'Join') : t('চলমান', 'Live')}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {battleHistory.length > 0 && (
                <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-3">
                  <h2 className="font-display text-base font-bold">
                    {t('সাম্প্রতিক ব্যাটল ফলাফল', 'Recent Battle History')}
                  </h2>
                  <div className="space-y-2 text-xs">
                    {battleHistory.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-[#202824]/10 dark:border-white/10"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold truncate">{item.title}</p>
                          <p className="text-[#202824]/65 dark:text-[#F2EFE9]/65 font-mono tabular-nums">
                            {item.correctCount}/{item.totalQuestions} · +{item.xpEarned} XP
                          </p>
                        </div>
                        <span className="font-mono font-bold text-[#203A32] dark:text-[#D8B878] shrink-0 tabular-nums">
                          {item.score} pts
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {battleStandings.length > 0 && (
                <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-bold flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
                      <span>{t('ব্যাটল ও লিডারবোর্ড শীর্ষ তালিকা', 'Arena Top Standings')}</span>
                    </h2>
                    <Link
                      to="/leaderboard"
                      className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      {t('সব র‍্যাংক', 'Full Rankings')}
                    </Link>
                  </div>
                  <div className="space-y-2 text-xs">
                    {battleStandings.map((entry, idx) => (
                      <div
                        key={entry.uid}
                        className="flex items-center justify-between gap-3 py-2 border-b last:border-b-0 border-[#202824]/10 dark:border-white/10"
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="font-mono font-bold text-[#315B4D] dark:text-[#D8B878] w-5 shrink-0">
                            #{idx + 1}
                          </span>
                          <span className="font-semibold truncate">{entry.displayName}</span>
                        </div>
                        <span className="font-mono font-bold tabular-nums shrink-0">
                          {entry.xp} XP
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : room.status === 'waiting' ? (
          /* ---------------- WAITING ROOM ---------------- */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                    {room.mode === 'duel' ? t('১ বনাম ১ ডুয়েল রুম', '1v1 Duel Room') : t('ব্যাটল রয়্যাল রুম', 'Battle Royale Room')}
                    {room.isPublic === false ? ` · ${t('প্রাইভেট', 'Private')}` : ''}
                  </p>
                  <h2 className="font-display text-xl font-bold mt-0.5">{room.title}</h2>
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 mt-1">
                    {room.questionCount} {t('প্রশ্ন', 'Questions')} · {room.secondsPerQuestion}s/{t('প্রশ্ন', 'Q')}
                    {room.chapterLabel ? ` · ${room.chapterLabel}` : ''}
                    {room.difficulty && room.difficulty !== 'all' ? ` · ${room.difficulty.toUpperCase()}` : ''}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleLeaveRoom}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold hover:bg-red-500/10 hover:text-red-700 dark:hover:text-red-300"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t('রুম ছাড়ুন', 'Leave')}</span>
                </button>
              </div>

              <div className="p-4 rounded-xl bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65">
                    {t('বন্ধুদের আমন্ত্রণ রুম কোড', 'Shareable Room Code')}
                  </p>
                  <p className="font-mono text-2xl font-bold tracking-widest tabular-nums mt-0.5">
                    {room.roomCode}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyInvite('code')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-white dark:bg-[#17211D] text-xs font-semibold"
                  >
                    {copiedType === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedType === 'code' ? t('কপি হয়েছে', 'Copied') : t('কোড কপি', 'Copy Code')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopyInvite('link')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold"
                  >
                    {copiedType === 'link' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedType === 'link' ? t('লিংক কপি হয়েছে', 'Link Copied') : t('ইনভাইট লিংক কপি', 'Copy Invite Link')}</span>
                  </button>
                </div>
              </div>

              <div className="p-3.5 rounded-lg border border-[#203A32]/15 dark:border-[#D8B878]/20 bg-[#203A32]/5 dark:bg-[#D8B878]/10 text-xs text-[#202824]/80 dark:text-[#F2EFE9]/80 leading-relaxed">
                {t(
                  'রিয়েল মাল্টিপ্লেয়ার শুরু করতে কমপক্ষে ২ জন সংযুক্ত প্রতিযোগী প্রয়োজন। বন্ধুকে উপরের লিংকটি পাঠান অথবা নিজে পরীক্ষা করতে অন্য একটি ব্রাউজার ট্যাবে লিংকটি খুলুন।',
                  'Real multiplayer requires at least 2 connected players. Send the invite link above to a classmate, or open the link in a second browser tab to test live.'
                )}
              </div>

              {isHost ? (
                <button
                  type="button"
                  onClick={handleStartMatch}
                  disabled={connectedPlayerCount < 2}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] font-semibold text-sm min-h-[46px] disabled:opacity-50"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {connectedPlayerCount < 2
                      ? t(`আরও ১ জন প্রতিযোগীর অপেক্ষায় (${connectedPlayerCount}/2)`, `Waiting for another player (${connectedPlayerCount}/2)`)
                      : t(`ম্যাচ শুরু করুন (${connectedPlayerCount} জন প্রস্তুত)`, `Start Live Match (${connectedPlayerCount} Ready)`)}
                  </span>
                </button>
              ) : (
                <div className="p-3.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] text-center text-sm font-medium">
                  {t('রুম হোস্ট খেলা শুরু করার জন্য অপেক্ষা করা হচ্ছে...', 'Waiting for room host to start the match...')}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-bold">
                  {t('যুক্ত হওয়া প্রতিযোগী', 'Connected Players')}
                </h3>
                <span className="font-mono text-xs tabular-nums">
                  {room.players.length}/{room.maxPlayers}
                </span>
              </div>
              <ul className="space-y-2.5">
                {room.players.map((p) => (
                  <li
                    key={p.playerId}
                    className="p-3 rounded-lg border border-[#202824]/10 dark:border-white/10 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate flex items-center gap-1.5">
                        {p.isHost && <Crown className="w-3.5 h-3.5 text-[#D8B878] shrink-0" aria-hidden="true" />}
                        <span>{p.displayName}</span>
                        {p.playerId === playerId && (
                          <span className="text-xs text-[#315B4D] dark:text-[#D8B878]">({t('আপনি', 'You')})</span>
                        )}
                      </p>
                      {p.collegeName && (
                        <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60 truncate">{p.collegeName}</p>
                      )}
                    </div>
                    <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300 shrink-0">
                      {p.connected ? t('অনলাইন', 'Ready') : t('অফলাইন', 'Offline')}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : room.status === 'countdown' ? (
          /* ---------------- COUNTDOWN ---------------- */
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-12 text-center space-y-4">
            <Swords className="w-10 h-10 mx-auto text-[#203A32] dark:text-[#D8B878]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-bold">{t('ব্যাটল শুরু হচ্ছে!', 'Battle Starting!')}</h2>
            <p className="font-mono text-5xl font-bold text-[#203A32] dark:text-[#D8B878] tabular-nums">
              {Math.max(1, remainingSec)}
            </p>
            <p className="text-sm text-[#202824]/70 dark:text-[#F2EFE9]/70">
              {t('প্রস্তুত হও — দ্রুত ও সঠিক উত্তরে বোনাস পয়েন্ট মিলবে!', 'Get ready — faster accurate answers earn bonus points!')}
            </p>
          </div>
        ) : room.status === 'finished' ? (
          /* ---------------- FINISHED PODIUM ---------------- */
          <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#202824]/10 dark:border-white/10 pb-4">
              <div>
                <p className="text-xs font-semibold text-[#315B4D] dark:text-[#D8B878]">
                  {t('ম্যাচ সম্পন্ন', 'Match Complete')}
                </p>
                <h2 className="font-display text-2xl font-bold mt-1">{room.title}</h2>
              </div>
              {savedXpBanner !== null && (
                <div className="px-4 py-2 rounded-lg bg-[#203A32]/10 dark:bg-[#D8B878]/15 text-sm font-semibold text-[#203A32] dark:text-[#D8B878] tabular-nums">
                  +{savedXpBanner} XP {t('সংরক্ষিত হয়েছে', 'Saved')}
                </div>
              )}
            </div>

            <div className="space-y-3">
              {room.players.map((p, idx) => (
                <div
                  key={p.playerId}
                  className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                    idx === 0
                      ? 'border-[#D8B878] bg-[#D8B878]/10'
                      : p.playerId === playerId
                      ? 'border-[#203A32]/40 bg-[#203A32]/5 dark:border-[#D8B878]/40 dark:bg-white/5'
                      : 'border-[#202824]/10 dark:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] font-mono text-sm font-bold flex items-center justify-center shrink-0 tabular-nums">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {p.displayName} {p.playerId === playerId ? `(${t('আপনি', 'You')})` : ''}
                      </p>
                      <p className="text-xs text-[#202824]/65 dark:text-[#F2EFE9]/65 tabular-nums">
                        {p.correctCount}/{room.questionCount} {t('সঠিক', 'correct')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-lg font-bold tabular-nums">{p.score}</p>
                    <p className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">pts</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleLeaveRoom}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-sm font-semibold min-h-[42px]"
              >
                <Swords className="w-4 h-4" aria-hidden="true" />
                <span>{t('লবিতে ফিরুন', 'Back to Arena Lobby')}</span>
              </button>
              <Link
                to="/leaderboard"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 text-sm font-semibold min-h-[42px]"
              >
                <Award className="w-4 h-4" aria-hidden="true" />
                <span>{t('লিডারবোর্ড দেখুন', 'View Leaderboard')}</span>
              </Link>
            </div>
          </div>
        ) : (
          /* ---------------- LIVE QUESTION & REVEAL ---------------- */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-6 space-y-5">
              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-xs font-semibold tabular-nums">
                  {t(`প্রশ্ন ${room.currentIndex + 1} / ${room.questionCount}`, `Question ${room.currentIndex + 1} / ${room.questionCount}`)}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums text-[#203A32] dark:text-[#D8B878]">
                  <Timer className="w-4 h-4" aria-hidden="true" />
                  <span>{remainingSec}s</span>
                </span>
              </div>

              <div className="h-2 rounded-full bg-[#202824]/10 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-[#203A32] dark:bg-[#D8B878] transition-all duration-100"
                  style={{ width: `${room.status === 'question' ? progressPct : 100}%` }}
                />
              </div>

              {room.question && (
                <>
                  <h2 className="font-display text-lg sm:text-xl font-bold leading-relaxed">
                    {room.question.questionText}
                  </h2>

                  <div className="grid grid-cols-1 gap-3">
                    {room.question.options.map((opt, idx) => {
                      const letters = ['ক', 'খ', 'গ', 'ঘ'];
                      const isReveal = room.status === 'reveal';
                      const isCorrect = isReveal && room.revealCorrectIndex === idx;
                      const isMine = selectedOption === idx;
                      const isWrongMine = isReveal && isMine && !isCorrect;
                      const voteCount =
                        room.answersDistribution ? room.answersDistribution[idx] : 0;

                      let btnStyle =
                        'border-[#202824]/15 dark:border-white/15 hover:border-[#203A32]/50 dark:hover:border-[#D8B878]/60';
                      if (isCorrect) {
                        btnStyle =
                          'border-emerald-600 bg-emerald-600/12 text-emerald-900 dark:text-emerald-200';
                      } else if (isWrongMine) {
                        btnStyle =
                          'border-red-600 bg-red-600/12 text-red-900 dark:text-red-200';
                      } else if (isMine) {
                        btnStyle =
                          'border-[#203A32] bg-[#203A32]/10 dark:border-[#D8B878] dark:bg-[#D8B878]/15';
                      }

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={room.status !== 'question' || selectedOption !== null}
                          onClick={() => handleSubmitAnswer(idx)}
                          className={`w-full p-4 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 min-h-[54px] ${btnStyle}`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-7 h-7 rounded-md bg-black/5 dark:bg-white/10 text-xs font-bold flex items-center justify-center shrink-0">
                              {lang === 'bn' ? letters[idx] : String.fromCharCode(65 + idx)}
                            </span>
                            <span className="text-sm sm:text-base font-medium leading-snug">{opt}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {isReveal && (
                              <span className="font-mono text-xs tabular-nums text-[#202824]/65 dark:text-[#F2EFE9]/65">
                                {voteCount} {t('জন', '')}
                              </span>
                            )}
                            {isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                            {isWrongMine && <XCircle className="w-4 h-4 text-red-600" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {room.status === 'question' && selectedOption !== null && (
                <p className="text-xs font-medium text-[#315B4D] dark:text-[#D8B878]">
                  {t(
                    'আপনার উত্তর জমা হয়েছে! বাকি প্রতিযোগীদের উত্তর শেষ হওয়া পর্যন্ত অপেক্ষা করুন...',
                    'Answer locked! Waiting for other competitors or timer...'
                  )}
                </p>
              )}

              {room.status === 'reveal' && room.question && (
                <div className="p-4 rounded-xl bg-[#F7F5F0] dark:bg-[#101714] border border-[#202824]/10 dark:border-white/10 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-[#203A32] dark:text-[#D8B878]">
                      {t('সমাধান ও ব্যাখ্যা', 'Explanation')}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        setAiModalPayload({
                          questionText: room.question!.questionText,
                          options: room.question!.options,
                          correctAnswer:
                            room.revealCorrectIndex !== null
                              ? room.question!.options[room.revealCorrectIndex]
                              : undefined,
                          selectedAnswer:
                            selectedOption !== null
                              ? room.question!.options[selectedOption]
                              : undefined,
                          subject: room.subjectLabel,
                          contextType: 'mcq',
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#203A32] dark:text-[#D8B878] hover:underline"
                    >
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('AI দিয়ে বিস্তারিত বুঝুন', 'Ask AI Tutor')}</span>
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-[#202824]/85 dark:text-[#F2EFE9]/85">
                    {room.revealExplanation || t('সঠিক অপশন উপরে সবুজ রঙে দেখানো হয়েছে।', 'Correct answer highlighted above.')}
                  </p>
                </div>
              )}
            </div>

            {/* Live Standings Sidebar */}
            <div className="lg:col-span-4 rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-sm font-bold">
                  {t('লাইভ স্কোরবোর্ড', 'Live Standings')}
                </h3>
                <button
                  type="button"
                  onClick={handleLeaveRoom}
                  className="text-xs text-red-600 dark:text-red-400 hover:underline"
                >
                  {t('ত্যাগ করুন', 'Exit')}
                </button>
              </div>
              <div className="space-y-2.5">
                {room.players.map((p, idx) => (
                  <div
                    key={p.playerId}
                    className={`p-3 rounded-lg border flex items-center justify-between gap-2 ${
                      p.playerId === playerId
                        ? 'border-[#203A32]/40 bg-[#203A32]/5 dark:border-[#D8B878]/40 dark:bg-white/5'
                        : 'border-[#202824]/10 dark:border-white/10'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        #{idx + 1} {p.displayName}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60 mt-0.5 tabular-nums">
                        <span>{p.answeredCurrent ? t('উত্তর দিয়েছে', 'Answered') : t('ভাবছে...', 'Thinking')}</span>
                        {p.streak >= 2 && (
                          <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                            <Flame className="w-3 h-3" aria-hidden="true" />
                            {p.streak}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-sm font-bold tabular-nums shrink-0">{p.score}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <AskAiModal payload={aiModalPayload} onClose={() => setAiModalPayload(null)} />
    </StudentLayout>
  );
}
