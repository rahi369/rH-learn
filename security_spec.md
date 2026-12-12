# RH Learn — Security Specification & Threat Model

## 1. Data Invariants

1. **Identity & Privilege Isolation**: No student can self-assign or escalate `admin_roles` or modify another student's `users/{uid}` document. Only `super_admin` (or the verified bootstrapped admin email) can manage `admin_roles`.
2. **8-Role Staff Separation**: `super_admin`, `admin`, `content_manager`, `question_manager`, `teacher`, `moderator`, `support_manager`, and `analyst` permissions are strictly compartmentalized in Firestore rules.
3. **PII Isolation & Parent Read-Only Snapshots**: User profile documents containing `email` are strictly readable only by the owner or verified Staff/Admin viewers. Linked parents read only the non-PII `parent_snapshots/{studentUid}` document matching `users/{parentUid}.linkedStudentUid`.
4. **Curriculum Draft Protection**: Unpublished subjects, chapters, topics, MCQs, CQs, board questions, exams, assignments, and notices (`isPublished == false`) are invisible to students via both `get` and `list`.
5. **Exam Attempt & Assignment Locking**: Attempt IDs (`{examId}_{uid}`) and submission IDs (`{assignmentId}_{uid}`) prevent duplicates. Submitted exam attempts are immutable; graded assignment scores can only be set by a verified teacher/admin.
6. **Referral Anti-Abuse**: Referral claims are keyed by `referredUid` (one claim per account), and `referrerUid != request.auth.uid` blocks self-referral.
7. **Immutable Audit & Security Trails**: `audit_logs` and `security_logs` cannot be updated or deleted by anyone.
8. **Temporal Integrity**: Enforced `createdAt`, `updatedAt`, `startedAt`, and `submittedAt` fields must equal `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)

1. **Self-Promotion to Super Admin**: Student writes `admin_roles/{studentUid}` with `{ role: "super_admin" }`.
2. **Unverified Admin Email Spoof**: User with admin email string but `email_verified: false` reads `admin_roles` or `users` list.
3. **Cross-Student PII Read**: Student A or Parent reads `/users/{studentB_Uid}`.
4. **Parent Unlinked Snapshot Read**: Parent without matching `linkedStudentUid` reads `/parent_snapshots/{studentUid}`.
5. **Shadow Field Injection on Profile**: Student creates `users/{uid}` with `isAdmin: true` or edits `status: "disabled"` back to `"active"`.
6. **Score Tampering Post-Submission**: Student updates `exam_attempts/{examId}_{uid}` after `status == "submitted"`, or grades their own `assignment_submissions/{id}`.
7. **Self-Referral Reward Farming**: Student creates `/referrals/{uid}` where `referrerUid == request.auth.uid`.
8. **Unpublished Exam / Question Leak**: Student lists `questions` or `exams` without filtering for `isPublished == true`.
9. **Spoofed Practice / Note Ownership**: Student creates `practice_sessions`, `study_plans`, or `personal_notes` with another `userId`.
10. **Forged Audit or Security Log**: Student creates/edits/deletes an entry in `audit_logs` or edits/deletes `security_logs`.
11. **Oversized ID Poisoning**: Client writes document with 500-character ID or invalid characters (`../evil`).
12. **Client Timestamp Forgery**: Client writes `createdAt` with a backdated `Timestamp` instead of `serverTimestamp()`.
