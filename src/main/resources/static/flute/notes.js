// The playable keys of a concert flute, and the standard fingering for each note.
// Finger codes: T thumb, 1-3 left index/middle/ring, G# left pinky,
//               4-6 right index/middle/ring, Eb / C# / C right pinky.
const KEYS = [
  { id: 'T',  hand: 'left',  finger: 'thumb' },
  { id: '1',  hand: 'left',  finger: 'index' },
  { id: '2',  hand: 'left',  finger: 'middle' },
  { id: '3',  hand: 'left',  finger: 'ring' },
  { id: 'G#', hand: 'left',  finger: 'pinky', cap: 'G♯' },
  { id: '4',  hand: 'right', finger: 'index' },
  { id: '5',  hand: 'right', finger: 'middle' },
  { id: '6',  hand: 'right', finger: 'ring' },
  { id: 'Eb', hand: 'right', finger: 'pinky', cap: 'E♭' },
  { id: 'C#', hand: 'right', finger: 'pinky', cap: 'C♯' },
  { id: 'C',  hand: 'right', finger: 'pinky', cap: 'C' },
];

// The low and middle octaves share fingerings from E up to C sharp:
// faster air, not different fingers, makes the higher note.
const FINGERINGS = {
  C4: 'T 1 2 3 4 5 6 C', 'C#4': 'T 1 2 3 4 5 6 C#', D4: 'T 1 2 3 4 5 6', Eb4: 'T 1 2 3 4 5 6 Eb',
  E4: 'T 1 2 3 4 5 Eb', F4: 'T 1 2 3 4 Eb', 'F#4': 'T 1 2 3 6 Eb', G4: 'T 1 2 3 Eb',
  'G#4': 'T 1 2 3 G# Eb', A4: 'T 1 2 Eb', Bb4: 'T 1 4 Eb', B4: 'T 1 Eb',
  C5: '1 Eb', 'C#5': 'Eb', D5: 'T 2 3 4 5 6', Eb5: 'T 2 3 4 5 6 Eb',
  E5: 'T 1 2 3 4 5 Eb', F5: 'T 1 2 3 4 Eb', 'F#5': 'T 1 2 3 6 Eb', G5: 'T 1 2 3 Eb',
  'G#5': 'T 1 2 3 G# Eb', A5: 'T 1 2 Eb', Bb5: 'T 1 4 Eb', B5: 'T 1 Eb',
  C6: '1 Eb', 'C#6': 'Eb', D6: 'T 2 3 Eb', Eb6: 'T 1 2 3 G# 4 5 6 Eb',
  E6: 'T 1 2 4 5 Eb', F6: 'T 1 3 4 Eb', 'F#6': 'T 1 3 6 Eb', G6: '1 2 3 Eb',
};

const SEMITONES = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 };

const NOTES = Object.entries(FINGERINGS).map(([id, keys]) => {
  const pitch = id.slice(0, -1), octave = +id.slice(-1);
  return {
    id, pitch, octave,
    name: pitch.replace('#', '♯').replace('b', '♭'),
    spoken: pitch.replace('#', ' sharp').replace('b', ' flat'),
    accidental: pitch[1] === '#' ? 'sharp' : pitch[1] === 'b' ? 'flat' : '',
    midi: 12 * (octave + 1) + SEMITONES[pitch],
    line: octave * 7 + 'CDEFGAB'.indexOf(pitch[0]), // staff position, one per letter
    keys: keys.split(' '),
  };
});
const NOTE = Object.fromEntries(NOTES.map(n => [n.id, n]));

// Every note that a set of pressed keys can sound, lowest first.
const notesFor = pressed =>
  NOTES.filter(n => n.keys.length === pressed.size && n.keys.every(k => pressed.has(k)));
