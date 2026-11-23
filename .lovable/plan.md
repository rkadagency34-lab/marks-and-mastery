# Smart Study Planner Extension

## Goal

Extend the current app without removing its marks, tasks, weekly timetable, exam tracker, student profiles, logo, or visual style. Keep the experience mobile-friendly and add the features requested in the uploaded brief.

## Work plan

1. **Account and private data foundation**
   - Add sign-up, sign-in, and sign-out.
   - Keep the existing ability to manage separate student profiles, now scoped to the signed-in account.
   - Move marks, tasks, timetable slots, exams, quiz history, study sessions, and syllabus records into private account-owned storage.
   - Preserve existing browser data and offer/import it into the account rather than silently discarding it.

2. **Navigation, theme, and existing modules**
   - Add the requested Home, Marks, Timetable, Quiz, and AI bottom navigation while keeping Tasks and Exams reachable from Home.
   - Add a working dark-mode toggle, loading/error/empty states, and mobile-safe forms and tables.
   - Keep existing marks, tasks, timetable, exam countdown, and their actions working.

3. **AKTU updates and PDF tools**
   - Add a four-second AKTU notice carousel with pause, swipe, dots, recent badges, and PDF links.
   - Add a searchable updates page, cached results and an official-site fallback when scraping fails.
   - Extract notice PDF text, provide simple-Hinglish AI summaries, and let users create a PDF from pasted text or an uploaded image.

4. **AI study assistant and study tracking**
   - Add the chat assistant with browser speech input/output and access only to the active student's saved study data.
   - Generate an editable weekly timetable using subjects, weak areas, exams, free hours, and college hours; save approved slots to the existing timetable.
   - Add start/stop study sessions, daily/weekly hour charts, streaks, suggestions, and browser reminders.
   - Match chat conversation shape and history storage to the two choices requested from you.

5. **AKTU quizzes and syllabus uploads**
   - Add semester/subject/unit/difficulty/length selection, timed MCQs, explanations, score review, saved history, and an option to turn weak topics into tasks.
   - Provide starter AKTU CSE 3rd/4th-semester subjects from the brief, with an uploaded syllabus taking priority when one is selected.
   - Add private multi-PDF upload, rename, delete, and active-syllabus selection for the quiz and assistant.

6. **Validation**
   - Check existing and new flows, account separation, private file access, mobile layout, button actions, loading/error recovery, and route metadata.
   - Run focused tests for data rules, review preview logs, and commit the completed changes.

## Assumptions and limits

- Existing local student profiles and their records should be imported into the signed-in account after successful sign-in; keep the browser copy until import is confirmed.
- One account can continue to contain multiple student profiles, with each student's study records separated.
- The AKTU notice feed depends on the official website's changing page structure; the brief's cached-data and official-site fallback will remain visible if a live scrape fails.
- Built-in subject names start from the topics listed in the brief; an uploaded syllabus is the source of truth for a student's current units.
- Browser reminders require permission and only run while the app is open.

## Technical details

- Use Lovable Cloud for authentication, private database records, and a private syllabus-file bucket. Enforce ownership with row-level security and storage policies.
- Use TanStack server functions for server-side AKTU fetching and AI Gateway requests; do not create Supabase Edge Functions in this TanStack Start app.
- Use the AI Gateway SDK for chat, summaries, quizzes, and timetable generation. Use browser speech APIs for dictation and read-aloud.
- Keep existing semantic design tokens, Plus Jakarta Sans, and blue/green/orange/red accents; add dark theme through the current token system.