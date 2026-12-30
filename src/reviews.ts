// Made-up people, ratings and reviews, standing in until there are real accounts.
export type Review = { name: string; stars: number; date: string; likes: number; friend?: boolean; text: string }
export type FilmCommunity = { story: string; spread: [number, number, number, number, number]; want: number; reviews: Review[] }

const r = (name: string, stars: number, date: string, likes: number, text: string, friend = false): Review => ({ name, stars, date, likes, text, friend })

// spread is the number of ratings from five stars down to one. Index matches films.
export const community: FilmCommunity[] = [
  { story: 'A night-shift waitress starts leaving one window lit for a regular who has stopped coming in.', spread: [412, 530, 190, 41, 12], want: 2310, reviews: [
    r('June', 5, '2026-11-02', 214, 'The whole film is that one window. I kept waiting for someone to walk up to it, and I was fine that it took so long.', true),
    r('Theo K.', 4, '2026-12-19', 37, 'Rain, neon, nobody saying what they mean. My kind of evening.'),
    r('marisol', 3, '2026-12-27', 6, 'Gorgeous to look at. The middle stretch lost me.'),
    r('Ravi', 5, '2025-08-14', 156, 'Went home and left the kitchen light on for no reason.', true) ] },
  { story: 'After her father dies, a marine surveyor returns to the coast he refused to leave.', spread: [268, 301, 122, 30, 9], want: 1475, reviews: [
    r('Ravi', 4, '2026-10-05', 88, 'You can hear the sea in every scene, even the indoor ones.', true),
    r('Ana', 5, '2026-12-11', 52, 'I have never cried at a tide table before.'),
    r('pilot light', 2, '2026-12-28', 4, 'Beautiful cliffs. Very long cliffs.'),
    r('June', 4, '2024-03-21', 41, 'Quiet, then suddenly not.', true) ] },
  { story: 'A courier drives across the desert to deliver a car to a brother he has not spoken to in nine years.', spread: [190, 344, 216, 77, 20], want: 980, reviews: [
    r('Theo K.', 4, '2026-09-30', 64, 'The road does half the acting.'),
    r('Mina', 5, '2026-12-02', 91, 'Two hours of one man not making a phone call. I loved every minute.', true),
    r('oak', 3, '2026-12-20', 11, 'I wanted him to stop the car more.'),
    r('Ana', 2, '2025-05-08', 8, 'All orange, not much else.') ] },
  { story: 'Three strangers keep meeting at an all-night laundromat during one very hot week.', spread: [355, 289, 101, 26, 14], want: 1822, reviews: [
    r('June', 4, '2026-11-18', 73, 'Made a laundromat feel like the safest place on earth.', true),
    r('Dele', 5, '2026-12-23', 129, 'The dryer scene. That is the review.'),
    r('marisol', 4, '2026-07-04', 22, 'Small, funny and kind.'),
    r('oak', 3, '2025-02-12', 5, 'Nothing happens, pleasantly.') ] },
  { story: 'Neighbours on a hillside take turns watching the houses that have been left behind.', spread: [144, 232, 160, 49, 16], want: 760, reviews: [
    r('Ana', 5, '2026-06-09', 47, 'That peach sky at the end stayed with me all week.'),
    r('Mina', 3, '2026-12-14', 19, 'I liked the neighbours more than the plot.', true),
    r('Theo K.', 4, '2026-12-25', 7, 'Watched it at golden hour. Recommend.'),
    r('pilot light', 2, '2025-01-30', 3, 'I kept waiting.') ] },
  { story: 'A girl spends the last summer before the farm is sold mapping everything in one field.', spread: [301, 270, 98, 19, 6], want: 1654, reviews: [
    r('Mina', 5, '2026-10-22', 102, 'I want to lie down in this film.', true),
    r('Dele', 4, '2026-11-29', 33, 'The barn should get its own credit.'),
    r('June', 4, '2026-12-17', 28, 'Gentle all the way through, and then the last shot.', true),
    r('oak', 5, '2024-09-03', 58, 'Made me call my grandmother.') ] },
  { story: 'On the last train out of the city, a translator finds a notebook written in her own language.', spread: [388, 402, 134, 28, 8], want: 2044, reviews: [
    r('Ravi', 5, '2026-12-08', 143, 'For anyone who has ever fallen asleep facing the window.', true),
    r('marisol', 4, '2026-12-26', 16, 'The light on the empty seats. That is all I needed.'),
    r('Ana', 4, '2026-04-17', 39, 'Homesick in the best way.'),
    r('Theo K.', 3, '2025-10-01', 12, 'A little too neat at the end.') ] },
  { story: 'A surveyor walks home across a frozen valley in the hour before dark.', spread: [96, 141, 88, 37, 15], want: 1190, reviews: [
    r('Dele', 4, '2026-12-29', 21, 'Cold in a way I enjoyed from under a blanket.'),
    r('June', 3, '2026-08-13', 14, 'More mood than story, but what a mood.', true),
    r('pilot light', 5, '2026-02-02', 45, 'Snow, footsteps, nothing else. Perfect.'),
    r('oak', 2, '2025-12-19', 6, 'I got sleepy.') ] },
]
