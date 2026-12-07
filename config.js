// Ton objectif. Modifie ces valeurs si ta course ou ton objectif changent.
window.RACE = {
  name: 'Marathon',
  date: '2027-04-03',          // AAAA-MM-JJ
  distanceKm: 42.195,
  targetTime: '3:40:00',       // h:mm:ss
  peakLongRunKm: 32,           // sortie longue visée au pic de préparation

  // Prédictions marathon affichées par ta montre (Garmin ne les fournit pas via l'API).
  // Sur la montre : Statistiques de performance > Prédictions de course.
  // Ajoute une ligne à chaque relevé : ['date AAAA-MM-JJ', 'temps h:mm:ss'], (garde la virgule)
  garminPredictions: [
    ['2026-11-12', '4:12:46'],
    ['2026-11-17', '4:14:54'],
    ['2026-11-24', '4:05:55'],
    ['2026-11-26', '4:06:36'],
    ['2026-11-27', '4:07:07'],
    ['2026-11-29', '4:07:23'],
    ['2026-11-30', '4:06:01'],
    ['2026-12-01', '4:03:43'],
  ],

  // Début du plan (lundi) et distance de ta première sortie longue
  planStart: '2026-11-09',
  startLongKm: 12,

  // Jour de ta sortie longue : MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY
  longRunDay: 'SUNDAY'
};
