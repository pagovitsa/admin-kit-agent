import { localeConfig } from './locale'

const greek = {
  'Open main menu': 'Άνοιγμα κύριου μενού',
  'Main menu': 'Κύριο μενού',
  'Close main menu': 'Κλείσιμο κύριου μενού',
  Main: 'Κύρια πλοήγηση',
  'Toggle sidebar': 'Εναλλαγή πλευρικού μενού',
  'Skip to content': 'Μετάβαση στο περιεχόμενο',
  'Search pages': 'Αναζήτηση σελίδων',
  'Search pages…': 'Αναζήτηση σελίδων…',
  'Switch theme': 'Αλλαγή θέματος',
  'Switch to light theme': 'Χρήση φωτεινού θέματος',
  'Switch to dark theme': 'Χρήση σκούρου θέματος',
  for: 'για',
  'No results': 'Δεν βρέθηκαν αποτελέσματα',
  'Check the spelling or try a shorter search.':
    'Ελέγξτε την ορθογραφία ή δοκιμάστε λιγότερους χαρακτήρες.',
  'Up arrow': 'Πάνω βέλος',
  'Down arrow': 'Κάτω βέλος',
  'to navigate': 'για πλοήγηση',
  'to select': 'για επιλογή',
  'to close': 'για κλείσιμο',
  Page: 'Σελίδα',
  'current page': 'τρέχουσα σελίδα',
  'Go to page': 'Μετάβαση στη σελίδα',
  'Go to previous page': 'Προηγούμενη σελίδα',
  'Go to next page': 'Επόμενη σελίδα',
  'Something went wrong': 'Κάτι πήγε στραβά',
  Retry: 'Δοκιμή ξανά',
  'The data could not be loaded. Check your connection and try again.':
    'Η φόρτωση απέτυχε. Ελέγξτε τη σύνδεσή σας και δοκιμάστε ξανά.',
  'Nothing matches': 'Δεν βρέθηκε αντιστοιχία για',
  Loading: 'Φόρτωση',
  of: 'από',
  pages: 'σελίδες',
  'Select all rows on this page': 'Επιλογή όλων των γραμμών της σελίδας',
  'No matching results': 'Δεν βρέθηκαν αποτελέσματα',
  'Nothing to show yet': 'Δεν υπάρχουν ακόμη εγγραφές',
  'Rows will appear here once there is data.': 'Οι εγγραφές θα εμφανιστούν εδώ μόλις προστεθούν.',
  Open: 'Άνοιγμα',
  Search: 'Αναζήτηση',
  'Search…': 'Αναζήτηση…',
} as const

/** Shared shell and table copy. User-defined labels come from the project brief. */
export function uiText(message: keyof typeof greek): string {
  return localeConfig.interfaceLocale.split('-')[0] === 'el' ? greek[message] : message
}
