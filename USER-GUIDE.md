# BoardTopper OS — Student User Guide

**Version 1.2.0 · Mathematics / Biology edition**

BoardTopper OS is a private, offline-first study system for CBSE Class 12. Its main goal is **better marks through visible, repeatable steps**: a realistic chapter sequence, focused practice, NCERT recall, previous-year questions (PYQs), mistake repair, and honest review. It is not a feed, a predictor of your board score, or a substitute for your teacher, textbook, official paper, or marking scheme.

## 1. Choose your track and set up

1. Open the app and choose **Mathematics** or **Biology** during first-launch setup. You can change the elective later in **Profile → Settings → Mathematics / Biology track**.
2. Enter your name, final-board date, wake time, and sleep time. The supplied re-exam and board dates are editable planning defaults, not a verified CBSE date sheet.
3. Mark only work you have actually completed. Do not tick Theory, NCERT, PYQs, Revision, or Mock-tested to make the dashboard look better.
4. Review the fixed schedule and the distraction checklist. Put your phone away and configure your device’s own Focus/Screen Time controls.
5. Export a JSON backup from **Profile → Backup** after setup and regularly afterwards.

Mathematics remains the default when an older backup has no track field. Both tracks’ chapter records are retained in the same `boardtopper-os-v1` local data and in JSON exports. Only the selected elective is used for current planning. Switching tracks updates the elective schedule slots, reminder wording, re-exam elective, and unfinished generated tasks for today; completed and custom tasks are preserved. Finish and close any active or pending study/mock timer before switching.

## 2. Biology scope and marks

The Biology seed contains 13 chapters in Units VI–X and uses the following **CBSE 2025–26 unit-level theory marks**:

| Unit | Unit name | Theory marks |
|---|---|---:|
| VI | Reproduction | 16 |
| VII | Genetics and Evolution | 20 |
| VIII | Biology and Human Welfare | 12 |
| IX | Biotechnology and its Applications | 12 |
| X | Ecology and Environment | 10 |
| **Total** | **Theory** | **70** |

Practical marks (30 in the cited CBSE document) are separate. CBSE publishes unit-level marks, not official chapter-wise marks. The chapter numbers in the app are **editable study allocations** that add up to the unit totals; they are not an official CBSE chapter-wise notification.

The app uses CBSE chapter wording, including **Human Health and Diseases**, **Biotechnology – Principles and Processes**, and **Biodiversity and its Conservation**. NCERT textbook wording can differ (for example, “Human Health and Disease” and “Biodiversity and Conservation”). Follow your school’s prescribed edition for exercises and terminology.

**Curriculum verification limit:** the official CBSE document fetched for this build is explicitly **2025–26**. An NCERT textbook “Reprint 2026–27” notice does not establish that CBSE has published a 2026–27 curriculum. Check the latest CBSE Academic curriculum and your school’s instructions before relying on the plan for a later exam cycle.

## 3. Your daily working loop

### Today

- Read the mission brief and the current/next fixed slot.
- Complete the numeric targets that match your track. Mathematics PYQs and Biology PYQs have separate saved targets.
- For each study slot, tick the restriction only after you have actually enabled OS Focus/app limits and put the phone away. Then press **START**.
- Do the shown tasks: read or solve actively, write the method/labels/sequence, and record attempted and correct answers.
- Use **Mark done** only after the timer finishes. If you stop early, use **Log cut short** and give a specific reason.
- Unfinished work carries forward as backlog. Clear the three oldest important backlog items first; never sacrifice meals, breaks, or sleep.

### Plan

- **Strict custom priority** follows your chapter numbers. Required prerequisites must reach the selected unlock stage first. Recommended preparation is guidance, not a lock.
- **Original weighted mode** retains Tier 1 gating and gives weak chapters 1.5× selection frequency. Subject weights are editable in Settings.
- Use **Apply to Today’s Unfinished Tasks** after changing priorities, recovery settings, or the track. Completed, custom, backlog, and mistake items are not silently erased.
- The planner does not automatically shorten breaks, move sleep, or add hours because you are behind.

### Practice and Progress

- Log attempted, correct, and time for every practice set. Correct answers cannot exceed attempted answers.
- Open **Progress → Chapter Matrix** to tick stages only after genuine completion. Mastery means Theory → NCERT → PYQs → Revision 1 → Revision 2 → Mock-tested.
- Use **Practice & Recall** for closed-book derivation/mechanism/labelled-recall tests. A “Yes” is evidence only when you actually reproduced the answer without notes.
- “Marks Secured Potential” is a tracking meter based on ticked stages, not a predicted examination score.

### Mistakes

Record the exact question, your wrong step, the correct method, and a prevention rule. Reviews return on days **1, 3, 7, 14, and 30**. Re-solve without looking at the old answer before marking a review complete. Mistakes from the inactive elective remain saved but do not generate current-track Brain Dump tasks.

### Mocks and sources

Use an official paper and follow its actual instructions. The built-in three-hour timer and section maxima/timings are editable planning templates, not a claimed official section pattern. After marking with the official scheme, enter section scores and silly-mark losses, then log the mistakes behind every lost mark. External NCERT/CBSE links need internet; the app’s own planning and records work offline after the first successful load.

## 4. English, Physical Education, and sheets

These tools remain available on either track:

- **English Core:** timed writing, word counts, saved drafts, and literature long-answer tracking. Verify prescribed lessons against your school’s edition.
- **Physical Education:** flowchart checklists, knock-out/league fixture calculator, and quick-reference notes.
- **Sheets:** student-added formula, reaction, format, and flowchart flashcards for closed-book recall. Biology students can use the same cards for terms, processes, diagrams, and distinctions.

## 5. Night Audit, backups, and offline use

At 20:00, complete the three-question **Night Audit** honestly. Each answer needs at least 15 specific words. The Day Score combines tasks, focused time, distraction control, and audit quality; it is an accountability measure, not a board-mark prediction. Then wind down and protect sleep.

- **Export JSON:** Profile → Export JSON backup. This includes chapter state, tasks, timers, mistakes, writing drafts, mocks, track, and settings.
- **Import JSON:** Profile → Import JSON backup. Review the imported track and chapter matrix before continuing.
- **Export calendar:** Profile → Export calendar (.ics). Import it into your calendar and verify alarms/time zone. Browser notifications can fail when the app is closed.
- **Offline:** after one successful load, the service worker caches the app shell and Guide media, including byte-range support for offline video seeking. Clearing site data or using a different browser/device can remove or separate local progress; export before clearing or switching devices.
- **Sharing:** progress images, read-only URL snapshots, and copied summaries are created only when you choose them. Snapshots do not include mistake answers or full backups.

## 6. Focus and safety limits

BoardTopper OS **cannot block Instagram, WhatsApp, YouTube, games, or other apps**. Use Android Digital Wellbeing/Focus, iOS Focus/Screen Time, or desktop controls, and keep the phone physically away. Visibility/distraction logging works only while the app is active. Wake Lock, notifications, installation, and media playback vary by browser and device; test them on your own phone. Do not use the app to justify lost sleep, skipped meals, or excessive screen time.

**Never miss twice:** clear three backlog items, resume the next priority chapter, and protect sleep.

## 7. Guide video and transcript

Open **Guide** in the bottom menu. The video is local to the app, has captions, and does **not** autoplay. Press Play when you are ready. If your browser cannot play the MP4, use the complete transcript below or the written sections above; no external video service is required.

### Narration transcript

1. “BoardTopper OS helps you turn preboard failure into a disciplined recovery. Its main goal is better marks through visible steps, NCERT keywords, PYQs and honest review, not more screen time.”
2. “First, choose Mathematics or Biology. Enter both exam dates and mark only the work you have actually completed. Your data stays in this browser, so export a JSON backup regularly.”
3. “Today shows your fixed slots and small tasks. Plan follows your chapter priorities. Required prerequisites come first, while recommended preparation stays optional. Tick the focus restriction, then press Start.”
4. “During practice, record attempted and correct answers. Log the exact mistake and its prevention rule. Tick Theory, NCERT and PYQs only when genuinely complete. Then close the book and recall.”
5. “Mistakes return on days one, three, seven, fourteen and thirty. Progress shows mastery, mocks and weak areas. At eight PM, complete the three-question Night Audit honestly.”
6. “This app cannot block other apps. Use Android Focus, iOS Screen Time or desktop controls, and keep your phone away. Notifications can fail when closed, so export the calendar. Protect meals, breaks and sleep.”
7. “Never miss twice. Clear three backlog items, resume your next priority chapter, and protect sleep. Open Guide anytime for this video, the transcript and step-by-step instructions.”

## 8. Quick troubleshooting

- **A chapter will not start:** check required prerequisites, the selected unlock stage, recovery pauses, and whether the slot belongs to the inactive elective.
- **The wrong elective appears:** open Settings and confirm the track; then use Apply to Today. Old backups without a track intentionally default to Mathematics.
- **A reminder did not arrive:** check browser permission and use the .ics calendar fallback; closed-app notifications are not guaranteed.
- **Offline media is unavailable:** reload once while online so the service worker can cache the Guide files, then test offline on your device.
- **Data seems missing:** check that you are using the same browser/profile and import your latest JSON backup. Do not clear site data before exporting.
