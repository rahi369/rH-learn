import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart2,
  Flag,
  Heart,
  MessageCircle,
  Plus,
  Send,
  ShieldCheck,
  Target,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import { StudentLayout } from '../../components/StudentLayout';
import { ReportIssueModal } from '../../components/ReportIssueModal';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import {
  addCommunityComment,
  createCommunityPost,
  createStudyGroup,
  deleteCommunityPost,
  fetchAppSettings,
  fetchCommunityComments,
  fetchCommunityPosts,
  fetchStudyGroups,
  joinStudyGroup,
  likeCommunityPost,
  voteStudyGroupPoll,
} from '../../services/firestoreService';
import { ALL_CLASS_OPTIONS } from '../../data/schoolCurriculumPack';
import { academicYearToClassId } from '../../services/studyExtrasService';
import {
  AcademicClassId,
  CommunityComment,
  CommunityGroupTag,
  CommunityPost,
  HscGroupId,
  StudyGroupRoom,
} from '../../types';

const GROUP_TABS: Array<{ id: CommunityGroupTag | 'all'; bn: string; en: string }> = [
  { id: 'all', bn: 'সব গ্রুপ', en: 'All Groups' },
  { id: 'science', bn: 'বিজ্ঞান', en: 'Science' },
  { id: 'humanities', bn: 'মানবিক', en: 'Humanities' },
  { id: 'business-studies', bn: 'ব্যবসায় শিক্ষা', en: 'Business Studies' },
  { id: 'general', bn: 'সাধারণ', en: 'General' },
];

export function CommunityPage() {
  const { t, lang } = useLanguage();
  const { firebaseUser, profile, adminRole } = useAuth();

  const [sectionTab, setSectionTab] = useState<'posts' | 'groups'>('posts');
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [studyGroups, setStudyGroups] = useState<StudyGroupRoom[]>([]);
  const [allowPosting, setAllowPosting] = useState(true);
  const [groupFilter, setGroupFilter] = useState<CommunityGroupTag | 'all'>('all');

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [groupTag, setGroupTag] = useState<CommunityGroupTag>(profile?.groupId || 'science');
  const [submitting, setSubmitting] = useState(false);

  const [showGroupForm, setShowGroupForm] = useState(false);
  const [sgName, setSgName] = useState('');
  const [sgDesc, setSgDesc] = useState('');
  const [sgClassId, setSgClassId] = useState<AcademicClassId>(() => {
    const cid = profile?.classId || academicYearToClassId(profile?.academicYear);
    return cid === 'all' ? 'hsc-1st' : cid;
  });
  const [sgGroupId, setSgGroupId] = useState<HscGroupId>(profile?.groupId || 'general');
  const [sgPollQuestion, setSgPollQuestion] = useState('');
  const [sgPollOptions, setSgPollOptions] = useState('');
  const [sgChallengeTarget, setSgChallengeTarget] = useState('');
  const [sgSaving, setSgSaving] = useState(false);

  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [commentsByPost, setCommentsByPost] = useState<Record<string, CommunityComment[]>>({});
  const [commentDraft, setCommentDraft] = useState('');
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [reportTarget, setReportTarget] = useState<CommunityPost | null>(null);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const [settings, list, groupsList] = await Promise.all([
        fetchAppSettings(),
        fetchCommunityPosts(false),
        fetchStudyGroups(false).catch(() => []),
      ]);
      setAllowPosting(settings.allowCommunityPosting);
      setPosts(list);
      setStudyGroups(groupsList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPosts();
  }, []);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !title.trim() || !body.trim()) return;
    setSubmitting(true);
    try {
      await createCommunityPost({
        userId: firebaseUser.uid,
        authorName: profile?.fullName || firebaseUser.email || 'Student',
        groupTag,
        title: title.trim(),
        body: body.trim(),
      });
      setTitle('');
      setBody('');
      setShowForm(false);
      await loadPosts();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateStudyGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !sgName.trim() || !sgDesc.trim()) return;
    setSgSaving(true);
    try {
      const options = sgPollOptions
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean)
        .slice(0, 6);
      await createStudyGroup({
        creatorUid: firebaseUser.uid,
        creatorName: profile?.fullName || firebaseUser.email || 'Student',
        classId: sgClassId,
        groupId: sgGroupId,
        name: sgName.trim(),
        description: sgDesc.trim(),
        pollQuestion: sgPollQuestion.trim() || undefined,
        pollOptions: options.length >= 2 ? options : undefined,
        challengeTarget: sgChallengeTarget.trim() || undefined,
      });
      setSgName('');
      setSgDesc('');
      setSgPollQuestion('');
      setSgPollOptions('');
      setSgChallengeTarget('');
      setShowGroupForm(false);
      await loadPosts();
    } catch (err) {
      console.error(err);
    } finally {
      setSgSaving(false);
    }
  };

  const handleJoinGroup = async (room: StudyGroupRoom) => {
    if (!firebaseUser) return;
    if (room.memberIds.includes(firebaseUser.uid)) return;
    setStudyGroups((prev) =>
      prev.map((g) =>
        g.id === room.id ? { ...g, memberIds: [...g.memberIds, firebaseUser.uid] } : g
      )
    );
    await joinStudyGroup(room.id, room.memberIds, firebaseUser.uid).catch(console.error);
  };

  const handleVotePoll = async (room: StudyGroupRoom, optionIndex: number) => {
    if (!firebaseUser) return;
    const currentVotes = room.pollVotes || {};
    const nextVotes = { ...currentVotes, [firebaseUser.uid]: optionIndex };
    setStudyGroups((prev) =>
      prev.map((g) => (g.id === room.id ? { ...g, pollVotes: nextVotes } : g))
    );
    await voteStudyGroupPoll(room.id, currentVotes, firebaseUser.uid, optionIndex).catch(
      console.error
    );
  };

  const toggleComments = async (postId: string) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
      return;
    }
    setExpandedPostId(postId);
    if (!commentsByPost[postId]) {
      const list = await fetchCommunityComments(postId);
      setCommentsByPost((prev) => ({ ...prev, [postId]: list }));
    }
  };

  const handleSendComment = async (post: CommunityPost) => {
    if (!firebaseUser || !commentDraft.trim()) return;
    try {
      await addCommunityComment({
        postId: post.id,
        currentCommentCount: post.commentCount,
        userId: firebaseUser.uid,
        authorName: profile?.fullName || firebaseUser.email || 'Student',
        body: commentDraft.trim(),
      });
      setCommentDraft('');
      const updated = await fetchCommunityComments(post.id);
      setCommentsByPost((prev) => ({ ...prev, [post.id]: updated }));
      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, commentCount: p.commentCount + 1 } : p))
      );
    } catch (err) {
      console.error(err);
    }
  };

  const handleLike = async (post: CommunityPost) => {
    if (likedIds.has(post.id)) return;
    setLikedIds((prev) => new Set([...prev, post.id]));
    setPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, likesCount: p.likesCount + 1 } : p))
    );
    await likeCommunityPost(post.id, post.likesCount).catch(() => {});
  };

  const handleDelete = async (postId: string) => {
    await deleteCommunityPost(postId);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const filtered = posts.filter((p) => groupFilter === 'all' || p.groupTag === groupFilter);
  const filteredGroups = studyGroups.filter(
    (g) => groupFilter === 'all' || g.groupId === groupFilter
  );

  return (
    <StudentLayout
      title={t('স্টাডি কমিউনিটি ও পোল (Study Community)', 'Study Community & Groups')}
      subtitle={t(
        'Class 6–12 শিক্ষার্থীদের একাডেমিক আলোচনা, স্টাডি গ্রুপ, চ্যালেঞ্জ ও লাইভ পোল',
        'Academic posts, peer study groups, weekly challenges, and live polls for Class 6–12'
      )}
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-[#203A32]/15 dark:border-[#D8B878]/25 bg-[#203A32]/5 dark:bg-[#D8B878]/10 px-4 py-3 flex items-start gap-2.5 text-xs">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#203A32] dark:text-[#D8B878]" />
          <span>
            {t(
              'একাডেমিক আচরণবিধি: কেবল পড়াশোনা, পরীক্ষার কৌশল ও গঠনমূলক আলোচনা শেয়ার করুন। অনুপযুক্ত পোস্ট রিপোর্ট করলে আমাদের মডারেশন টিম দ্রুত ব্যবস্থা নেবে।',
              'Academic Guidelines: Keep discussions focused on study tips, resources, and constructive peer collaboration.'
            )}
          </span>
        </div>

        {/* Section Mode Switcher */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#202824]/10 dark:border-white/10 pb-3">
          <button
            type="button"
            onClick={() => setSectionTab('posts')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold ${
              sectionTab === 'posts'
                ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                : 'bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10'
            }`}
          >
            <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(`আলোচনা পোস্ট (${filtered.length})`, `Discussion Posts (${filtered.length})`)}</span>
          </button>
          <button
            type="button"
            onClick={() => setSectionTab('groups')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold ${
              sectionTab === 'groups'
                ? 'bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714]'
                : 'bg-[#FFFFFF] dark:bg-[#17211D] border border-[#202824]/10 dark:border-white/10'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t(`স্টাডি গ্রুপ ও পোল (${filteredGroups.length})`, `Study Groups & Polls (${filteredGroups.length})`)}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {GROUP_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setGroupFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                  groupFilter === tab.id
                    ? 'bg-[#203A32] text-white border-[#203A32] dark:bg-[#D8B878] dark:text-[#101714]'
                    : 'bg-[#FFFFFF] dark:bg-[#17211D] border-[#202824]/10 dark:border-white/10'
                }`}
              >
                {t(tab.bn, tab.en)}
              </button>
            ))}
          </div>

          {sectionTab === 'posts' ? (
            firebaseUser && allowPosting ? (
              <button
                type="button"
                onClick={() => setShowForm((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[38px]"
              >
                <Plus className="w-4 h-4" />
                <span>{t('নতুন পোস্ট লিখুন', 'New Study Post')}</span>
              </button>
            ) : !firebaseUser ? (
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg bg-[#203A32] text-white text-xs font-semibold"
              >
                {t('পোস্ট করতে সাইন ইন করুন', 'Sign in to Post')}
              </Link>
            ) : (
              <span className="text-xs text-[#202824]/60 dark:text-[#F2EFE9]/60">
                {t('নতুন পোস্ট সাময়িকভাবে বন্ধ আছে।', 'New community posts are temporarily paused.')}
              </span>
            )
          ) : firebaseUser ? (
            <button
              type="button"
              onClick={() => setShowGroupForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold min-h-[38px]"
            >
              <Plus className="w-4 h-4" />
              <span>{t('স্টাডি গ্রুপ তৈরি করুন', 'Create Study Group')}</span>
            </button>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg bg-[#203A32] text-white text-xs font-semibold"
            >
              {t('গ্রুপে যোগ দিতে সাইন ইন করুন', 'Sign in to Join Groups')}
            </Link>
          )}
        </div>

        {sectionTab === 'posts' ? (
          <>
            {showForm && firebaseUser && allowPosting && (
              <form
                onSubmit={handleCreatePost}
                className="rounded-xl border border-[#203A32]/25 dark:border-[#D8B878]/30 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium mb-1">{t('শিরোনাম', 'Post Title')}</label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={t('যেমন: পদার্থবিজ্ঞান MCQ সময় কমানোর কৌশল...', 'e.g., Tips for solving Physics MCQs faster...')}
                      className="w-full px-3.5 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('গ্রুপ', 'Group')}</label>
                    <select
                      value={groupTag}
                      onChange={(e) => setGroupTag(e.target.value as CommunityGroupTag)}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    >
                      <option value="science">{t('বিজ্ঞান', 'Science')}</option>
                      <option value="humanities">{t('মানবিক', 'Humanities')}</option>
                      <option value="business-studies">{t('ব্যবসায় শিক্ষা', 'Business Studies')}</option>
                      <option value="general">{t('সাধারণ', 'General')}</option>
                    </select>
                  </div>
                </div>

                <textarea
                  rows={3}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder={t('আপনার অভিজ্ঞতা, রুটিন বা নোট শেয়ার করুন...', 'Share study strategies, revision notes, or exam tips...')}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                  >
                    {t('বাতিল', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
                  >
                    {submitting ? t('প্রকাশ হচ্ছে...', 'Publishing...') : t('প্রকাশ করুন', 'Publish Post')}
                  </button>
                </div>
              </form>
            )}

            {loading ? (
              <div className="h-36 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
            ) : filtered.length === 0 ? (
              <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-2">
                <Users className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
                <p className="text-sm font-semibold">{t('এই গ্রুপে এখনো কোনো পোস্ট নেই', 'No community posts in this group yet')}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((post) => {
                  const comments = commentsByPost[post.id] || [];
                  const isExpanded = expandedPostId === post.id;
                  return (
                    <article
                      key={post.id}
                      className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#315B4D] dark:text-[#D8B878]">
                        <span>
                          {post.authorName} · {post.groupTag}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setReportTarget(post)}
                            className="text-[#202824]/60 dark:text-[#F2EFE9]/60 hover:text-amber-700"
                            aria-label={t('রিপোর্ট', 'Report')}
                          >
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                          {(firebaseUser?.uid === post.userId || adminRole) && (
                            <button
                              type="button"
                              onClick={() => void handleDelete(post.id)}
                              className="text-red-600 hover:opacity-80"
                              aria-label={t('মুছুন', 'Delete')}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <h2 className="font-display text-base sm:text-lg font-bold">{post.title}</h2>
                      <p className="text-sm leading-relaxed whitespace-pre-line">{post.body}</p>

                      <div className="flex items-center gap-4 pt-2 border-t border-[#202824]/10 dark:border-white/10 text-xs">
                        <button
                          type="button"
                          onClick={() => void handleLike(post)}
                          className={`inline-flex items-center gap-1.5 font-semibold ${
                            likedIds.has(post.id) ? 'text-rose-600' : 'text-[#202824]/75 dark:text-[#F2EFE9]/75'
                          }`}
                        >
                          <Heart className="w-3.5 h-3.5" />
                          <span>{post.likesCount}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleComments(post.id)}
                          className="inline-flex items-center gap-1.5 font-semibold text-[#203A32] dark:text-[#D8B878]"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>
                            {post.commentCount} {t('মন্তব্য', 'Comments')}
                          </span>
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="pt-3 border-t border-[#202824]/10 dark:border-white/10 space-y-3">
                          {comments.map((c) => (
                            <div key={c.id} className="p-3 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] text-xs space-y-1">
                              <p className="font-semibold">{c.authorName}</p>
                              <p className="leading-relaxed">{c.body}</p>
                            </div>
                          ))}
                          {firebaseUser && (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={commentDraft}
                                onChange={(e) => setCommentDraft(e.target.value)}
                                placeholder={t('মন্তব্য লিখুন...', 'Add a constructive comment...')}
                                className="flex-1 px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
                              />
                              <button
                                type="button"
                                onClick={() => void handleSendComment(post)}
                                disabled={!commentDraft.trim()}
                                className="px-3 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
                              >
                                <Send className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            {showGroupForm && firebaseUser && (
              <form
                onSubmit={handleCreateStudyGroup}
                className="rounded-xl border border-[#203A32]/25 dark:border-[#D8B878]/30 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-4"
              >
                <h2 className="font-display text-base font-bold">
                  {t('নতুন স্টাডি গ্রুপ ও লাইভ পোল তৈরি করুন', 'Create Study Group & Live Poll')}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('গ্রুপের নাম', 'Group Name')}</label>
                    <input
                      type="text"
                      required
                      value={sgName}
                      onChange={(e) => setSgName(e.target.value)}
                      placeholder={t('যেমন: HSC 2nd Year Physics Circle', 'e.g., SSC Science Evening Squad')}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('শ্রেণি', 'Class')}</label>
                    <select
                      value={sgClassId}
                      onChange={(e) => setSgClassId(e.target.value as AcademicClassId)}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    >
                      {ALL_CLASS_OPTIONS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {lang === 'bn' ? c.nameBn : c.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('বিভাগ', 'Group')}</label>
                    <select
                      value={sgGroupId}
                      onChange={(e) => setSgGroupId(e.target.value as HscGroupId)}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                    >
                      <option value="general">{t('সাধারণ (৬ষ্ঠ–৮ম / সাধারণ)', 'General (Class 6-8 / Common)')}</option>
                      <option value="science">{t('বিজ্ঞান', 'Science')}</option>
                      <option value="humanities">{t('মানবিক', 'Humanities')}</option>
                      <option value="business-studies">{t('ব্যবসায় শিক্ষা', 'Business Studies')}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">{t('বিবরণ', 'Description')}</label>
                  <textarea
                    rows={2}
                    required
                    value={sgDesc}
                    onChange={(e) => setSgDesc(e.target.value)}
                    placeholder={t('এই স্টাডি গ্রুপের উদ্দেশ্য ও আলোচনার বিষয় লিখুন...', 'Describe this study group focus and goals...')}
                    className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('সাপ্তাহিক চ্যালেঞ্জ (ঐচ্ছিক)', 'Challenge Target (Optional)')}</label>
                    <input
                      type="text"
                      value={sgChallengeTarget}
                      onChange={(e) => setSgChallengeTarget(e.target.value)}
                      placeholder={t('যেমন: সপ্তাহে ১০০ MCQ সমাধান', 'e.g., Solve 100 MCQs this week')}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('পোল প্রশ্ন (ঐচ্ছিক)', 'Poll Question (Optional)')}</label>
                    <input
                      type="text"
                      value={sgPollQuestion}
                      onChange={(e) => setSgPollQuestion(e.target.value)}
                      placeholder={t('পরবর্তী মডেল টেস্ট কোন বিষয়ে?', 'Next group mock test subject?')}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">{t('পোল অপশন (কমা দিয়ে)', 'Poll Options (comma-separated)')}</label>
                    <input
                      type="text"
                      value={sgPollOptions}
                      onChange={(e) => setSgPollOptions(e.target.value)}
                      placeholder={t('পদার্থবিজ্ঞান, রসায়ন, গণিত', 'Physics, Chemistry, Math')}
                      className="w-full px-3 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 bg-[#F7F5F0] dark:bg-[#101714] text-xs"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowGroupForm(false)}
                    className="px-4 py-2 rounded-lg border border-[#202824]/15 dark:border-white/15 text-xs font-semibold"
                  >
                    {t('বাতিল', 'Cancel')}
                  </button>
                  <button
                    type="submit"
                    disabled={sgSaving}
                    className="px-4 py-2 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] text-xs font-semibold disabled:opacity-50"
                  >
                    {sgSaving ? t('তৈরি হচ্ছে...', 'Creating...') : t('গ্রুপ চালু করুন', 'Launch Group')}
                  </button>
                </div>
              </form>
            )}

            {loading ? (
              <div className="h-36 rounded-xl bg-[#FFFFFF] dark:bg-[#17211D] animate-pulse" />
            ) : filteredGroups.length === 0 ? (
              <div className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-8 text-center space-y-2">
                <Users className="w-8 h-8 mx-auto text-[#203A32] dark:text-[#D8B878]" />
                <p className="text-sm font-semibold">{t('এখনো কোনো স্টাডি গ্রুপ নেই', 'No study groups created yet')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredGroups.map((room) => {
                  const classInfo = ALL_CLASS_OPTIONS.find((c) => c.id === room.classId);
                  const isMember = Boolean(firebaseUser && room.memberIds.includes(firebaseUser.uid));
                  const votesObj = room.pollVotes || {};
                  const totalVotes = Object.keys(votesObj).length;
                  const myVote = firebaseUser ? votesObj[firebaseUser.uid] : undefined;

                  return (
                    <article
                      key={room.id}
                      className="rounded-xl border border-[#202824]/10 dark:border-white/10 bg-[#FFFFFF] dark:bg-[#17211D] p-5 space-y-3 flex flex-col justify-between"
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#315B4D] dark:text-[#D8B878]">
                          <span>
                            {classInfo ? (lang === 'bn' ? classInfo.nameBn : classInfo.nameEn) : room.classId} · {room.groupId}
                          </span>
                          <span className="font-mono font-semibold tabular-nums">
                            {room.memberIds.length} {t('সদস্য', 'members')}
                          </span>
                        </div>

                        <h2 className="font-display text-base font-bold">{room.name}</h2>
                        <p className="text-xs text-[#202824]/75 dark:text-[#F2EFE9]/75 leading-relaxed">
                          {room.description}
                        </p>

                        {room.challengeTarget && (
                          <div className="p-2.5 rounded-lg bg-[#F7F5F0] dark:bg-[#101714] text-xs flex items-center gap-2">
                            <Target className="w-3.5 h-3.5 text-[#203A32] dark:text-[#D8B878] shrink-0" />
                            <span>
                              <strong>{t('চ্যালেঞ্জ:', 'Challenge:')}</strong> {room.challengeTarget}
                            </span>
                          </div>
                        )}

                        {room.pollQuestion && room.pollOptions && room.pollOptions.length > 0 && (
                          <div className="p-3 rounded-lg border border-[#202824]/10 dark:border-white/10 bg-[#F7F5F0]/60 dark:bg-[#101714]/60 space-y-2">
                            <div className="flex items-center justify-between gap-2 text-xs font-semibold">
                              <span className="inline-flex items-center gap-1.5">
                                <BarChart2 className="w-3.5 h-3.5 text-[#203A32] dark:text-[#D8B878]" />
                                {room.pollQuestion}
                              </span>
                              <span className="font-mono opacity-65 tabular-nums">{totalVotes} {t('ভোট', 'votes')}</span>
                            </div>
                            <div className="space-y-1.5">
                              {room.pollOptions.map((opt, idx) => {
                                const count = Object.values(votesObj).filter((v) => v === idx).length;
                                const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                                const selected = myVote === idx;
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    disabled={!firebaseUser}
                                    onClick={() => void handleVotePoll(room, idx)}
                                    className={`w-full text-left relative overflow-hidden rounded-md border px-3 py-1.5 text-xs transition-colors ${
                                      selected
                                        ? 'border-[#203A32] dark:border-[#D8B878] font-semibold'
                                        : 'border-[#202824]/10 dark:border-white/10 hover:border-[#203A32]/35'
                                    }`}
                                  >
                                    <div
                                      className="absolute inset-y-0 left-0 bg-[#203A32]/12 dark:bg-[#D8B878]/18 transition-all"
                                      style={{ width: `${pct}%` }}
                                    />
                                    <div className="relative flex items-center justify-between gap-2">
                                      <span>{opt}</span>
                                      <span className="font-mono tabular-nums">{pct}%</span>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="pt-2 border-t border-[#202824]/10 dark:border-white/10 flex items-center justify-between gap-2 text-xs">
                        <span className="text-[#202824]/60 dark:text-[#F2EFE9]/60">
                          {t('পরিচালক:', 'Host:')} {room.creatorName}
                        </span>
                        {firebaseUser && (
                          isMember ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>{t('যুক্ত আছেন', 'Joined')}</span>
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleJoinGroup(room)}
                              className="px-3 py-1.5 rounded-lg bg-[#203A32] text-white dark:bg-[#D8B878] dark:text-[#101714] font-semibold"
                            >
                              {t('গ্রুপে যোগ দিন', 'Join Group')}
                            </button>
                          )
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <ReportIssueModal
        isOpen={Boolean(reportTarget)}
        onClose={() => setReportTarget(null)}
        targetType="community_post"
        targetId={reportTarget?.id || ''}
        targetTitle={reportTarget?.title}
      />
    </StudentLayout>
  );
}
