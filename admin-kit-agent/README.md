# Admin Kit Agent 0.6.0-rc.2 · bcoders

Εργαλείο ανοιχτού κώδικα της bcoders για δημιουργία και επέκταση εφαρμογών Next.js 16, React 19, React Aria και Tailwind CSS 4. Το template περιέχει 54 σελίδες, 7 από αυτές dashboards, και 3 ανακατευθύνσεις. Το plugin έχει 9 skills, 2 agents, μία εντολή αρχικοποίησης και 3 hooks.

Για νέο dashboard με Supabase Auth, Prisma και CRUD δείτε τον [οδηγό backend](scripts/backend/BACKEND.md) και το [παράδειγμα](tests/fixtures/crud.json). Η σύνδεση με βάση απαιτεί ξεχωριστή ρύθμιση.

**Στην εφαρμογή αναφοράς οι οθόνες σύνδεσης, εγγραφής, επαναφοράς και OTP είναι demo.** Δεν ταυτοποιούν χρήστες. Κάθε σελίδα είναι διαθέσιμη χωρίς συνεδρία. Τα δεδομένα, οι προσκλήσεις, τα μηνύματα και οι μεταφορτώσεις προσομοιώνουν ροές UI. Για πραγματική εφαρμογή χρειάζονται backend, αυθεντικοποίηση και έλεγχοι δικαιωμάτων στον server.

## Αναβάθμιση σε doctor.7

Η τοπική έκδοση είναι 0.6.0-rc.2. Επιβεβαιώστε το build από το νέο project. Κρατήστε τον παλιό φάκελο μέχρι να ολοκληρωθεί ο έλεγχος. Δημιουργήστε νέο snapshot από τη ρίζα του repo.

```sh
node admin-kit-agent/scripts/prepare-marketplace.mjs ../bcoders-0.6.0-rc.2 --both
```

Για αλλαγή πηγής, ελέγξτε πρώτα τις καταχωρίσεις με `codex plugin marketplace list` ή `claude plugin marketplace list`. Οι ακόλουθες εντολές αφορούν μόνο τοπικά marketplaces με μοναδικό plugin το Admin Kit. Αν μοιράζονται με άλλα plugins, κρατήστε την καταχώριση και ενημερώστε την αρχική πηγή. Εκτελέστε το τμήμα του δικού σας CLI. Σταματήστε σε κάθε σφάλμα.

```sh
# Codex
codex plugin remove admin-kit@bcoders
codex plugin marketplace remove bcoders
codex plugin marketplace add "$PWD/../bcoders-0.6.0-rc.2"
codex plugin add admin-kit@bcoders
# Claude Code
claude plugin uninstall admin-kit@admin-kit-local --keep-data
claude plugin marketplace remove admin-kit-local
claude plugin install admin-kit --marketplace "$PWD/../bcoders-0.6.0-rc.2/admin-kit-agent"
```

Ανοίξτε νέα συνεδρία σε άδειο φάκελο. Ζητήστε ένα μικρό focused admin με την εγκατεστημένη έκδοση. Στο νέο project τρέξτε `npm run --silent doctor`. Τα `build` και `doctorBuild` πρέπει να γράφουν `doctor.7`. Πριν από το `npm ci` αναμένεται προειδοποίηση `INSTALL`. Τα παλιά projects κρατούν τα τοπικά scripts τους.

## Από άδειο φάκελο σε admin

Με Node 24, npm και το κατάλληλο CLI στο PATH, τρέξτε την πρώτη εντολή μία φορά από τη ρίζα του repo. Κρατήστε τον φάκελο που δημιουργεί. Εκτελέστε τις εντολές για το εργαλείο σας και ανοίξτε νέα συνεδρία σε άδειο φάκελο.

```sh
node admin-kit-agent/scripts/prepare-marketplace.mjs ../bcoders-0.6.0-rc.2 --both
# Codex
codex plugin marketplace add "$PWD/../bcoders-0.6.0-rc.2"
codex plugin add admin-kit@bcoders
# Claude Code
claude plugin install admin-kit --marketplace "$PWD/../bcoders-0.6.0-rc.2/admin-kit-agent"
```

1. «Με το admin-kit και το admin-builder φτιάξε admin ξενοδοχείου με Overview, Bookings και Rooms. Βάλε δείγματα με Guest και Status.»
2. Ανοίξτε τον φάκελο της εφαρμογής. «Πρόσθεσε στο Bookings το component BookingFilter με φίλτρο κατάστασης και μετρητή αποτελεσμάτων.»
3. «Στο ίδιο component βάλε Reset που καθαρίζει και την αναζήτηση. Άλλαξε το όνομα σε Aster Suites και το θέμα σε ocean. Κράτησε τα δεδομένα.»

Το [admin-builder](skills/admin-builder/SKILL.md) περιλαμβάνει παράδειγμα JSON για το `node admin-kit-agent/scripts/scaffold.mjs my-admin --brief brief.json`. Στη νέα εφαρμογή τρέξτε `npm ci`, `npm run format` και `npm run check`. Πριν από αλλαγές τρέξτε `npm run admin -- inspect`. Οι πίνακες διαβάζουν τοπικά δείγματα ή λίστες JSON μέσω GET από /api της ίδιας εφαρμογής. Η μόνιμη αποθήκευση απαιτεί backend. Χωρίς --brief δημιουργείται η πλήρης συλλογή παραδειγμάτων.

## Συλλογή UI

Το /component-preview στα νέα focused projects περιλαμβάνει διαδραστικά παραδείγματα για φόρμες, μενού, μηνύματα και διαχείριση κρατήσεων. Οι υλοποιήσεις ακολουθούν τις συμβάσεις του Admin Kit με React Aria. Για δεύτερο σενάριο ενός component χρησιμοποιήστε `npm run admin -- example StayCounter maximum` και επεξεργαστείτε το .maximum.preview.tsx. Για έλεγχο και στους τρεις browsers δείτε το [QA](qa/README.md).

## Custom components στην 0.5.0

Στα νέα focused projects δώστε διαδοχικά prompts όπως «Φτιάξε μετρητή διανυκτερεύσεων με όρια 1–7 στην Overview» και «Πρόσθεσε Reset και συνολικό κόστος 85 € ανά βράδυ». Η εντολή `npm run admin -- registry` εμφανίζει τα διαθέσιμα αρχεία. Με `npm run preview` ανοίξτε το /component-preview στον τοπικό server. Τα παραδείγματα βρίσκονται δίπλα στα custom components σε αρχεία .preview.tsx.

Χρησιμοποιήστε `npm run admin -- design round compact sans` για αλλαγές στο design system και `npm run admin -- remember reset-label "Reset stay"` για προτιμήσεις που διατηρούνται στο admin-memory.json. Μην αποθηκεύετε προσωπικά δεδομένα ή κωδικούς. Το `npm run check` ελέγχει τον κώδικα. Ο οπτικός έλεγχος εκτελείται χωριστά με `node qa/scripts/components.mjs /path/to/app /path/to/images` από τον φάκελο του plugin, με εγκατεστημένα τα εργαλεία QA και Chromium. Προαιρετικά δώστε ως τελευταίο όρισμα ξεχωριστό φάκελο εικόνων αναφοράς.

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
node admin-kit-agent/scripts/prepare-marketplace.mjs ../admin-kit-marketplace-0.6.0-rc.2
claude plugin install admin-kit --marketplace "$PWD/../admin-kit-marketplace-0.6.0-rc.2"
```

Στο Claude Code η εντολή είναι `/admin-kit:init my-admin`. Το `admin-kit-builder` επεκτείνει το kit και το `accessibility-tester` κάνει review. Το `mcp.example.json` είναι προαιρετικό και δεν ενεργοποιείται αυτόματα.

Στο Codex ανοίξτε τη ρίζα της νέας εφαρμογής ή υποφάκελό της. Το AGENTS.md παραπέμπει στα τοπικά .agents/skills και .claude/skills. Το CLAUDE.md περιλαμβάνει τις ίδιες οδηγίες. Ελέγξτε τα hooks από Settings → Hooks πριν τα εγκρίνετε. Ενεργοποιήστε τα μόνο σε αξιόπιστα projects.

Στα projects Admin Kit το PreToolUse του Codex εμποδίζει αλλαγές μέσω `apply_patch` και εντολές shell που αναφέρουν ρητά αρχεία `.env*`, ακόμη και για ανάγνωση. Επιτρέπεται μόνο το ακριβές όνομα `.env.example`. Το Codex αναφέρει και τις εντολές PowerShell ως `Bash`. Το PostToolUse ελέγχει μορφοποίηση και lint μετά το patch. Το Stop ελέγχει TypeScript. Τρέξτε `npm run check` και τον έλεγχο browser χωριστά.

Ο έλεγχος εξετάζει το κείμενο της αρχικής εντολής. Μπορεί να μπλοκάρει ακόμη και αναφορές σε σχόλια. Δεν καλύπτει αξιόπιστα δυναμικές διαδρομές, έμμεση πρόσβαση από scripts ή επόμενες εισόδους σε ήδη ενεργή διεργασία. Για απομόνωση κρατήστε τα μυστικά εκτός του φακέλου εργασίας.

- Το marker είναι adminKit.version στο package.json. Ελέγξτε το με node scripts/kit-info.mjs <folder> μέσα από το plugin.
- Στο Claude Code το PreToolUse καλύπτει Read, Edit και Write για τα δηλωμένα αρχεία .env. Δεν καλύπτει εντολές shell. Μη διατηρείτε μυστικά στο template ή σε αρχεία διανομής.
- Στο Claude Code το PostToolUse σε Edit/Write χρησιμοποιεί τους τοπικούς Prettier για ts, tsx, mts, cts, js, jsx, mjs, cjs, css, json και md και ESLint και Oxlint για τον κώδικα JS/TS. Το Stop ελέγχει TypeScript στα αναγνωρισμένα projects της συνεδρίας και το τρέχον kit. Τα χρονικά όρια περιλαμβάνουν όλα τα εργαλεία κάθε hook.
- Για τη γλώσσα, το νόμισμα, τις δεκαδικές συμβάσεις και τη ζώνη ώρας χρησιμοποιήστε src/config/locale.ts. Αμφίσημη εισαγωγή ποσού απαιτεί διόρθωση. Στο src/config/navigation.ts δηλώστε κάθε νέα σελίδα στο navigation ή αιτιολογήστε την εξαίρεσή της στο unlistedRoutes.

## Έλεγχοι τιμολογίων και κάλυψης στην 0.5.0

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

Διατηρήστε κοινή έκδοση στα .codex-plugin/plugin.json και .claude-plugin/plugin.json, στο ../admin-kit/package.json (version και adminKit.version), στο qa/package.json, στις δύο αντίστοιχες εγγραφές κάθε package-lock.json και στην πρώτη έκδοση του CHANGELOG.md. Ενημερώστε το README, τρέξτε συγχρονισμό και ελέγξτε με node scripts/check-version.mjs.

Οι έλεγχοι έκδοσης χρειάζονται περιβάλλον POSIX με zip, unzip και ξεχωριστά Node 20.19 και 24 με npm. Η έκδοση παράγεται ως υποψήφιο αρχείο και εγκρίνεται μετά τον έλεγχο του ίδιου του ZIP.

```sh
node scripts/release.mjs
NODE20=/path/to/node20/bin/node NODE24=/path/to/node24/bin/node node scripts/check-release.mjs
```

Η πρώτη εντολή τρέχει αυστηρή επαλήθευση, ελέγχει το περιεχόμενο και γράφει ZIP και SHA-256 στον γονέα. Δεν αντικαθιστά υπάρχουσα έκδοση χωρίς --replace. Το scripts/build-zip.mjs είναι ισοδύναμο. Η δεύτερη είναι ο πλήρης έλεγχος του υποψήφιου ZIP. Δέχεται προαιρετικά το αρχείο και έναν νέο φάκελο αποτελεσμάτων ως δύο ορίσματα. Ελέγχει αρχεία και CRC, αποσυμπιέζει, εκτελεί node tests, δημιουργεί καθαρά projects με τα δύο Node, εγκαθιστά από lockfiles, ελέγχει και τα δύο builds και τρέχει το Playwright με Node 24 εναντίον κάθε server. Τα release.json, licenses.json, plugin-*.json, unit-*.json και οι αναφορές browser-*/ γράφονται έξω από το ZIP. Αποτυχία ή παράλειψη απαιτεί διερεύνηση πριν από χρήση. Όταν αλλάξει ο κώδικας, δημιουργήστε νέο υποψήφιο αρχείο και επαναλάβετε τον έλεγχο.

Για γρήγορο επανέλεγχο του plugin εκτελέστε node scripts/run-tests.mjs --strict. Για αυτοτελείς δοκιμές browser δείτε qa/README.md. Το qa έχει δικό του lockfile και το Playwright δεν προστίθεται στην εφαρμογή. Το axe-core μπορεί να υπάρχει μεταβατικά στο project. Ο checker του skill χρειάζεται προσβάσιμη εγκατάσταση Playwright και Chromium και για αυστηρή αξιολόγηση axe-core. Κωδικοί εξόδου και επιλογές στο skills/senior-frontend/SKILL.md.

## Διανομή

Ο κώδικας της bcoders διατίθεται με [MIT](LICENSE). Μπορείτε να τον χρησιμοποιήσετε, να τον τροποποιήσετε και να τον διανείμετε, και σε εμπορικά έργα, διατηρώντας τη δήλωση πνευματικών δικαιωμάτων και τους όρους της άδειας. Οι [όροι τρίτων](THIRD-PARTY-NOTICES.md) παραμένουν σε ισχύ.

## Project Doctor · build doctor.7

Σε νέο focused project τρέξτε `npm run --silent doctor`. Για προηγούμενη εγκατάσταση ή για τη συλλογή αναφοράς δώστε από τη ρίζα του repo `node admin-kit-agent/scripts/doctor.mjs /path/to/project`. Η εξωτερική εντολή διαβάζει τα αρχεία χωρίς να εκτελεί κώδικα του project. Η διάγνωση επιστρέφει JSON. Ο κωδικός 1 δηλώνει σφάλματα, ενώ οι προειδοποιήσεις μόνες τους επιστρέφουν 0.

Ελέγχονται το build και οι διαθέσιμες λειτουργίες. Σε focused projects ελέγχονται επίσης η αντιστοίχιση σελίδων και ρυθμίσεων, η μνήμη και τα παραδείγματα. Η εντολή δεν τροποποιεί αρχεία. Για παλιό ευρετήριο προεπισκοπήσεων ελέγξτε πρώτα τα παραδείγματα, μετά τρέξτε `npm run admin -- sync` και επαναλάβετε τον έλεγχο. Οι εγγραφές του CLI περιμένουν έως 15 δευτερόλεπτα για το .admin-kit.lock. Μετά από βίαιο τερματισμό ελέγξτε το PID και βεβαιωθείτε ότι δεν υπάρχει ενεργή εγγραφή πριν αφαιρέσετε κλείδωμα που έχει μείνει. Για το νέο visual QA δημιουργήστε νέα βάση εικόνων σε διαφορετικό φάκελο.

### Ελληνική εφαρμογή και συντήρηση
Στο brief ορίστε `"locale":"el"` για ελληνική πλοήγηση, αναζήτηση, πίνακες, αριθμούς και ημερομηνίες. Το `en` είναι η προεπιλογή. Επιλέξτε χωριστά νόμισμα και ζώνη ώρας στο src/config/locale.ts. Δώστε εσείς τα ονόματα και τα δείγματα της επιχείρησης στη γλώσσα που θέλετε.

Για μετονομασία ενός named export τρέξτε πρώτα `npm run admin -- rename OrderCount OrdersTotal --dry-run` και μετά την ίδια εντολή χωρίς το τελευταίο όρισμα. Απαιτείται npm ci. Το TypeScript ελέγχει τις αλλαγές πριν από την εγγραφή. Διατηρούνται τα ονόματα των αρχείων και των previews. Ελέγξτε τη λίστα αρχείων και ολοκληρώστε με format και check. Για αναίρεση της μετονομασίας αντιστρέψτε τα ονόματα. Τα ονόματα που είναι απλό κείμενο μένουν ίδια.

Το admin-previews.json καταγράφει τα παραδείγματα που δημιουργεί το CLI. Το sync σταματά αν κάποιο λείπει. Αφαιρέστε τη σχετική εγγραφή μόνο για σκόπιμη κατάργηση. Για έλεγχο παλιού project χρησιμοποιήστε το εξωτερικό Doctor. Τα παλιότερα projects δεν αποκτούν αυτόματα τις νέες εντολές.

Τα πεδία στο brief δέχονται προαιρετικά `"type":"number"` για ποσά και `"type":"text"` για κωδικούς όπως το «0012». Ο ίδιος έλεγχος ισχύει και στα δεδομένα του API. Στα ελληνικά η αναζήτηση βρίσκει το «Μέλι» με «ΜΕΛΙ» και το 1234.5 με «1.234,5» ή «1234,5».

Στη μετονομασία ελέγξτε το `preservedBindings`. Π.χ. το `{ SalesCard: RevenueCard }` διατηρεί το αποθηκευμένο κλειδί SalesCard. Το edit διατηρεί τις δημόσιες εξαγωγές named και default. Μια ανεξάρτητη σελίδα αναφοράς στο navigation.ts μπορεί να διαβάζει πολλές υπάρχουσες ενότητες με sectionBySlug.

Αν το dry run επιστρέψει `blocked: true`, διαβάστε το αρχείο, τη γραμμή και το κλειδί στο `risks`. Για δυναμικό κατάλογο καρτών δηλώστε ρητά τα σταθερά κλειδιά και δοκιμάστε ξανά πριν από την εγγραφή. Κάθε αρχείο preview χρειάζεται default export. Η αναζήτηση σελίδων και η αναζήτηση πίνακα δέχονται ελληνικές λέξεις και χωρίς τόνους.

Για τις συγκρίσεις εικόνων δημιουργήστε νέα βάση με την doctor.7. Οι λεπτομέρειες βρίσκονται στο [QA](qa/README.md).

### Τι αλλάζει στην doctor.6

- Το edit συγκρίνει τις εξαγωγές μέσω του εγκατεστημένου TypeScript πριν γράψει. Παραμένει διαθέσιμος βασικός στατικός έλεγχος πριν την εγκατάσταση.
- Τα previews δέχονται τύπους όπως `Partial<Stock.Props>` και ελέγχουν εισαγωγές τύπων, δυναμικές εισαγωγές και το default export.
- Ο Doctor εντοπίζει ελλείψεις σε ρυθμίσεις γλώσσας, μηνύματα και providers, καθώς και στα αρχικά εικονίδια του `scripts/icons`.

- Το rename σταματά αν το component φορτώνεται δυναμικά από σταθερή διαδρομή ή αν το namespace επανεξάγεται. Κρατήστε τα αποθηκευμένα ονόματα σε ρητό χάρτη και ελέγξτε την τιμή στην οθόνη μετά την αλλαγή.
- Το edit ελέγχει και τους δημόσιους τύπους και τις βοηθητικές συναρτήσεις. Το sync ελέγχει τις εισαγωγές των previews πριν γράψει. Για PREVIEW_UNVERIFIED εκτελέστε και τον τοπικό έλεγχο TypeScript.
- Ο Doctor αναγνωρίζει ελλείψεις σε βασικά modules που εξακολουθούν να χρησιμοποιούνται, ελέγχει τη σημασιολογική έκδοση και προειδοποιεί για εισαγωγές του admin-memory.json μέσα στο src.
- Τα αρχικά SVG και ICO ακολουθούν το θέμα. Η αλλαγή θέματος διατηρεί τα προσαρμοσμένα αρχεία.

Η έκδοση του plugin παραμένει 0.5.0. Για υφιστάμενο admin εκτελέστε πρώτα τον εξωτερικό Doctor. Η ενημέρωση του plugin δεν αντικαθιστά αυτόματα τα scripts του project.
