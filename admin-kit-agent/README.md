# Admin Kit Agent 0.3.3 · bcoders

Εργαλείο ανοιχτού κώδικα της bcoders για δημιουργία και επέκταση εφαρμογών Next.js 16, React 19, React Aria και Tailwind CSS 4. Το template περιέχει 54 σελίδες, 7 από αυτές dashboards, και 3 ανακατευθύνσεις. Το plugin έχει 8 skills, 2 agents, μία εντολή αρχικοποίησης και 3 hooks.

**Οι οθόνες σύνδεσης, εγγραφής, επαναφοράς και OTP είναι demo.** Δεν ταυτοποιούν χρήστες. Κάθε σελίδα είναι διαθέσιμη χωρίς συνεδρία. Τα δεδομένα, οι προσκλήσεις, τα μηνύματα και οι μεταφορτώσεις προσομοιώνουν ροές UI. Για πραγματική εφαρμογή χρειάζονται backend, αυθεντικοποίηση και έλεγχοι δικαιωμάτων στον server.

## Δημιουργία εφαρμογής

Από τον γονικό φάκελο του αποσυμπιεσμένου plugin, με Node 24 (επίσης 20.19.x ή 22.13+ στη σειρά 22) και npm στο PATH, εκτελέστε

```sh
node admin-kit-agent/scripts/scaffold.mjs "my admin"
cd "my admin"
npm ci
npm run check
npm run dev
```

Χωρίς όρισμα ο προορισμός είναι ./admin-kit. Ο προορισμός πρέπει να είναι νέος ή κενός, έξω από άλλο kit. Το scaffold δεν αναβαθμίζει υπάρχοντα projects. Οι εγκαταστάσεις χρειάζονται πρόσβαση στο npm. Το build χρησιμοποιεί next/font/google για την Inter.

Το npm run check εκτελεί typecheck, lint, έλεγχο μορφοποίησης, Vitest και production build. Το ESLint 10 ελέγχει Next.js, React Hooks και TypeScript. Το Oxlint ελέγχει JSX, προσβασιμότητα και imports. Ο πίνακας χρησιμοποιεί το use no memo για τα μεταβαλλόμενα αντικείμενα του TanStack Table v8. Η εξαίρεση του lint ισχύει μόνο στην κλήση useReactTable.

## Claude Code και Codex

Για μία συνεδρία χρησιμοποιήστε την πρώτη εντολή. Για μόνιμη εγκατάσταση τρέξτε τις δύο επόμενες από τη ρίζα του repo. Κρατήστε τον φάκελο του marketplace. Η προετοιμασία αποκλείει τις εγκατεστημένες εξαρτήσεις και τις αναφορές QA. Η απευθείας εγκατάσταση από φάκελο όπου έχει τρέξει το QA αντιγράφει και αυτές τις εξαρτήσεις.

```sh
claude --plugin-dir /path/to/admin-kit-agent
node admin-kit-agent/scripts/prepare-marketplace.mjs ../admin-kit-marketplace-0.3.3
claude plugin install admin-kit --marketplace "$PWD/../admin-kit-marketplace-0.3.3"
```

Στο Claude Code η εντολή είναι `/admin-kit:init my-admin`. Το `admin-kit-builder` επεκτείνει το kit και το `accessibility-tester` κάνει review. Το `mcp.example.json` είναι προαιρετικό και δεν ενεργοποιείται αυτόματα.

Στο Codex ανοίξτε τη ρίζα της νέας εφαρμογής. Το AGENTS.md παραπέμπει στα τοπικά .agents/skills και .claude/skills. Το CLAUDE.md περιλαμβάνει τις ίδιες οδηγίες. Τα hooks του plugin απαιτούν ενεργό Claude Code. Στο Codex τρέξτε npm run check και τον έλεγχο browser χωριστά.

- Το marker είναι adminKit.version στο package.json. Ελέγξτε το με node scripts/kit-info.mjs <folder> μέσα από το plugin.
- Το PreToolUse καλύπτει Read, Edit και Write για τα δηλωμένα αρχεία .env. Δεν απομονώνει μυστικά από το shell, άλλα εργαλεία ή το Codex. Μη διατηρείτε μυστικά στο template ή σε αρχεία διανομής.
- Το PostToolUse σε Edit/Write χρησιμοποιεί τους τοπικούς Prettier για ts, tsx, mts, cts, js, jsx, mjs, cjs, css, json και md και ESLint και Oxlint για τον κώδικα JS/TS. Το Stop ελέγχει TypeScript στα αναγνωρισμένα projects της συνεδρίας και το τρέχον kit. Τα χρονικά όρια περιλαμβάνουν όλα τα εργαλεία κάθε hook.
- Για τη γλώσσα, το νόμισμα, τις δεκαδικές συμβάσεις και τη ζώνη ώρας χρησιμοποιήστε src/config/locale.ts. Αμφίσημη εισαγωγή ποσού απαιτεί διόρθωση. Στο src/config/navigation.ts δηλώστε κάθε νέα σελίδα στο navigation ή αιτιολογήστε την εξαίρεσή της στο unlistedRoutes.

## Έλεγχοι τιμολογίων και κάλυψης στην 0.3.3

Στα ποσά, τις ποσότητες και τα ποσοστά του τιμολογίου γράψτε ρητά 0 για μηδενική τιμή. Κενά πεδία, σκέτα σύμβολα ή κωδικοί νομίσματος και αόρατα σημάδια ανάμεσα σε ψηφία απαιτούν διόρθωση.

Όταν λείπει τμήμα ημερομηνίας, συμπληρώστε το πριν από την εκτύπωση. Επιβεβαιώστε αριθμητικές αλλαγές με Tab ή Enter. Όσο το ποσό βρίσκεται σε επεξεργασία, το PDF του browser εμφανίζει οδηγία αντί για προηγούμενο παραστατικό. Οι εκθέτες και τα κυκλωμένα ψηφία απορρίπτονται. Οι γραμμές και τα σύνολα περιορίζονται σε 999.999.999.999.999 υπομονάδες του νομίσματος, δηλαδή 9.999.999.999.999,99 USD. Πέρα από το όριο απαιτείται μείωση του ποσού.

Η λίστα qa/lib/routes.mjs πρέπει να συμφωνεί με τις σελίδες του src/app, μαζί με τις ανακατευθύνσεις. Ο έλεγχος σταματά σε απόκλιση. Δυναμικές και παράλληλες διαδρομές απαιτούν επέκταση της αντιστοίχισης στο scripts/_routes.mjs πριν από χρήση. Το adminKit.version ακολουθεί SemVer 2.0.0.

## Πηγές και συγχρονισμός

Από τη ρίζα του plugin, το γειτονικό ../admin-kit είναι η πηγή της εφαρμογής, των tests της, των tokens στο src/app/globals.css και των ρυθμίσεών της. Το template δημιουργείται από εκεί. Πηγή για skills, agents, hooks και commands είναι ο φάκελος του plugin. Κρατήστε τα manifests και τα lockfiles σε τοπικό έλεγχο εκδόσεων. Ελέγξτε τις διαφορές πριν τη συγχώνευση.

```sh
node scripts/sync-template.mjs --check
node scripts/sync-template.mjs --verify-skills
node scripts/sync-template.mjs
node scripts/sync-template.mjs --fix-skills
node scripts/verify.mjs --strict --require-source
```

Οι δύο πρώτες εντολές αναφέρουν διαφορές με exit 1. Το template.manifest.json προστατεύει ανεξάρτητες αλλαγές. Το --fix-skills επαναφέρει τις ελλείψεις και ελέγχει και τα .claude/agents. Χρησιμοποιήστε --force μόνο μετά από αντίγραφο και έλεγχο των αλλαγών που θα αντικατασταθούν. Με ανεξάρτητη αποσυμπίεση χωρίς project, το node scripts/verify.mjs --strict συγκρίνει το template με το manifest και αναφέρει ότι δεν έλεγξε τις τοπικές αντιγραφές.

## Διαδικασία έκδοσης

Διατηρήστε κοινή έκδοση στο .claude-plugin/plugin.json, στο ../admin-kit/package.json (version και adminKit.version), στο qa/package.json, στις δύο αντίστοιχες εγγραφές κάθε package-lock.json και στην πρώτη έκδοση του CHANGELOG.md. Ενημερώστε το README, τρέξτε συγχρονισμό και ελέγξτε με node scripts/check-version.mjs.

Οι έλεγχοι έκδοσης χρειάζονται περιβάλλον POSIX με zip, unzip και ξεχωριστά Node 20.19 και 24 με npm. Η έκδοση παράγεται ως υποψήφιο αρχείο και εγκρίνεται μετά τον έλεγχο του ίδιου του ZIP.

```sh
node scripts/release.mjs
NODE20=/path/to/node20/bin/node NODE24=/path/to/node24/bin/node node scripts/check-release.mjs
```

Η πρώτη εντολή τρέχει αυστηρή επαλήθευση, ελέγχει το περιεχόμενο και γράφει ZIP και SHA-256 στον γονέα. Δεν αντικαθιστά υπάρχουσα έκδοση χωρίς --replace. Το scripts/build-zip.mjs είναι ισοδύναμο. Η δεύτερη είναι ο πλήρης έλεγχος του υποψήφιου ZIP. Δέχεται προαιρετικά το αρχείο και έναν νέο φάκελο αποτελεσμάτων ως δύο ορίσματα. Ελέγχει αρχεία και CRC, αποσυμπιέζει, εκτελεί node tests, δημιουργεί καθαρά projects με τα δύο Node, εγκαθιστά από lockfiles, ελέγχει και τα δύο builds και τρέχει το Playwright με Node 24 εναντίον κάθε server. Τα release.json, licenses.json, plugin-*.json, unit-*.json και οι αναφορές browser-*/ γράφονται έξω από το ZIP. Αποτυχία ή παράλειψη απαιτεί διερεύνηση πριν από χρήση. Όταν αλλάξει ο κώδικας, δημιουργήστε νέο υποψήφιο αρχείο και επαναλάβετε τον έλεγχο.

Για γρήγορο επανέλεγχο του plugin εκτελέστε node scripts/run-tests.mjs --strict. Για αυτοτελείς δοκιμές browser δείτε qa/README.md. Το qa έχει δικό του lockfile και το Playwright δεν προστίθεται στην εφαρμογή. Το axe-core μπορεί να υπάρχει μεταβατικά στο project. Ο checker του skill χρειάζεται προσβάσιμη εγκατάσταση Playwright και Chromium και για αυστηρή αξιολόγηση axe-core. Κωδικοί εξόδου και επιλογές στο skills/senior-frontend/SKILL.md.

## Διανομή

Ο κώδικας της bcoders διατίθεται με [MIT](LICENSE). Μπορείτε να τον χρησιμοποιήσετε, να τον τροποποιήσετε και να τον διανείμετε, και σε εμπορικά έργα, διατηρώντας τη δήλωση πνευματικών δικαιωμάτων και τους όρους της άδειας. Οι [όροι τρίτων](THIRD-PARTY-NOTICES.md) παραμένουν σε ισχύ.
