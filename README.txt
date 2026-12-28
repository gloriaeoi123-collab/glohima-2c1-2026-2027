GLOHIMA / GATEWAY LIVE — experimental course repository
Gloria Hidalgo-Machirant (EOI) · with the assistance of ChatGPT

FIRST INSTALLATION
1. Extract the ZIP. Upload the CONTENTS of the extracted folder to the root of your new public GitHub repository (including the tools folder). Do not upload one enclosing folder. Do not overwrite any existing repository.
2. In GitHub Pages settings, choose the main branch and root folder. Open the published site.
3. Click Teacher Workspace. The group pages are initially empty; no fictitious teaching content has been included.

DAILY WORKFLOW
• Monthly Teaching Pack: add materials under Gateway categories. Set the planning cycle. January starts in cycle 4 (term 2); you can change this. The pack numbers and planning cycles are separate. Click Save pack to course. The existing printable PDF and standalone HTML exports are still available.
• Teaching Mosaic: plan the 3 terms in the familiar grid. Click Save roadmap to course. A connection panel compares the manually planned session counts, prepared pack items, and the number of registered sessions for a selected group/cycle. These are deliberately different measures. It does not overwrite your roadmap.
• Session Planner: select a pack, tick activities, and Add selected materials to session. The activities are copied independently so you can adapt them. Enter date and session number; choose a group. You can also add completely new items. Set an inventory category and, if useful, a precise inventory label. Click Save to course. A brand new session is a draft. The original HTML/PDF (print)/PowerPoint exports remain available. Standalone editable HTML may contain teacher notes; keep that copy private.
• Back in Teacher Workspace, publish only the session you want students to see. Publishing a new session archives the previous current session for THAT group. Return to draft, archive, or publish again at any time. If you remove a current session to draft, the prior automatically archived session can be restored. An archived session is not deleted.
• After class: open Confirm coverage for a published or archived session. Untick anything not covered. Add unexpected work and its category. Save coverage. Only confirmed items in non-draft sessions appear in the student's cumulative inventory. The initial planned item list is captured when a session is first published. Editing a confirmed session's content resets confirmation so you can check it again.
• The course homepage editor in Teacher Workspace lets you change group labels, schedule, and an announcement. Do not change any HTML for routine content edits.

PUBLISH TO GITHUB
All edits first go into a course-specific browser working copy (IndexedDB). They do NOT automatically change GitHub. From Teacher Workspace click Export course-data.js for GitHub. Upload the downloaded file to the ROOT of the repository, replacing course-data.js. This one file contains the course configuration, packs, roadmap, session register and confirmed coverage. Reload after GitHub Pages publishes. Keep a backup of each export. If the browser does not support local storage, export before closing the page. A different computer will see only the last uploaded course file. Do not edit the same course from two computers simultaneously without first publishing and reloading the newest version.

USE WITH YOUR EXISTING GOOGLE SITES
The original Session Planner has PowerPoint export. Use it to update your familiar Google Slides workflow and existing Google Sites in parallel. There is no need to retype session contents. A public classroom-only HTML export is also possible and strips teacher notes.

PRIVACY & PORTABILITY
The repository is public. Drafts and Monthly Teaching Packs included in course-data.js are NOT secret; they are simply absent from student navigation. All session teacher-note fields are removed from the course-data export, but any materials, attachments, inventory labels, or other text you include remain public. Do not enter student personal information or confidential material in the shared course. Keep private teacher-only plans as local standalone HTML. Use resource links instead of very large attachments.
You can download the repository for offline access: student pages and embedded lesson content use relative links. External Gateway/AULES, linked files and embedded Google Slides still need internet. Browser working storage may be restricted for file:// URLs. For reliable editing, use the published GitHub Pages site.
Standalone HTML exports can be imported from Teacher Workspace. Importing a Mosaic replaces only the roadmap, not packs/sessions. New academic year: start a new course repo and import the old Mosaic or selected packs. The year/group/template system remains independent of the student archive.

FIRST-VERSION SCOPE
No direct GitHub credentials or automatic upload. The course inventory compiles the explicit item categories and inventory labels/titles you confirm; it does not infer a comprehensive glossary out of arbitrary PDFs or external slides. You can ask ChatGPT to analyse the downloaded repository and improve inventories later. The original session template's format and exports were retained. This initial implementation passed code syntax and data-rule checks; interactive operation and PDF/PPTX output must still be verified on GitHub in your browser. Avoid relying on it for a live class until tested.

COVERAGE TRACKER (already installed in this complete ZIP)
1. Open Teacher Workspace. The Coverage Tracker link opens the group comparison.
2. As you create sessions, activities selected from the same Monthly Teaching Pack have matching activity identities. Duplicating sessions preserves the identities. Separately typed activities are matched only by the same category, title and content (not by AI or fuzzy matching). Older records have a fallback identity based on their content.
3. In the Session Planner, mark any homework activity using the Homework checkbox in the item editor. You can also identify homework directly in Confirm coverage.
4. After class, select Confirm coverage for a published or archived session. Check what was covered, untick what wasn't, and mark homework as Not assigned, Assigned · not reviewed, or Reviewed / dealt with. You can record unexpected teaching work too. Homework review is a record of classroom handling, not individual submission tracking.
5. The Coverage Tracker shows group-by-group statuses without any further data entry. A missing group cell means an item has not been scheduled for that group. Drafts/unconfirmed sessions are not treated as actual coverage. Earlier removed planned work and prior confirmed records remain visible. Use the filters for outstanding work, homework, differences between groups, or confirmed work. Print/save as PDF or export HTML.
6. Export course-data.js from Teacher Workspace and upload that file to the repository root whenever you want your changes persisted online. Nothing automatically uploads to GitHub. Avoid confidential details: this is a public repository and the teacher navigation does not enforce authentication.

NOTES
The Coverage Tracker is a teacher-facing tool and is not included in the student homepage. The student's cumulative inventory continues to show confirmed learning only; assigned but unreviewed homework does not count as covered.
This update was checked for JavaScript syntax and tested for the core data rules (including group matching, pending work, homework review, history and student inventory filtering). It has not yet been verified end to end in an interactive browser.
