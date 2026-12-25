export type Film = {
  title: string
  year: number
  director: string
  still: number
  description: string
  /** A soft background colour taken from the still. */
  wash: string
}

export const films: Film[] = [
  { title: 'The Last Light', year: 2024, director: 'Mara Voss', still: 0, description: 'A rain-soaked street outside a warmly lit diner at night', wash: '#553e2a' },
  { title: 'Where the Tide Goes', year: 2019, director: 'Inez Calder', still: 1, description: 'Waves breaking against a steep and misty coast', wash: '#4d6674' },
  { title: 'Nothing for Miles', year: 2022, director: 'Dante Reyes', still: 2, description: 'A lone car on a rust-colored desert road', wash: '#825140' },
  { title: 'Spin Cycle', year: 2021, director: 'Nora Min', still: 3, description: 'A green-lit laundromat seen from an empty street', wash: '#3c5444' },
  { title: 'All the Empty Houses', year: 2018, director: 'Leah Sato', still: 4, description: 'Hillside houses under a peach evening sky', wash: '#825340' },
  { title: 'The Quiet Field', year: 2023, director: 'Elliot Vale', still: 5, description: 'A weathered barn and a figure standing in tall grass', wash: '#41516d' },
  { title: 'The Night Train Home', year: 2020, director: 'Amal Haddad', still: 6, description: 'Golden light falling into an empty train carriage', wash: '#55432a' },
  { title: 'Blue Hour', year: 2025, director: 'Ada Lind', still: 7, description: 'A lone walker crosses a snowfield at twilight', wash: '#375470' },
]
