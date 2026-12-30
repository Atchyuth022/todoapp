// Tunes are written as bars split by "|". Each note is <name><octave>:<beats>.
const TUNES = {
  steps:   { title: 'Three-note steps', bpm: 66, bars: 'B4:2 A4:2 | G4:4 | G4:2 A4:2 | B4:4' },
  buns:    { title: 'Hot Cross Buns', bpm: 72, bars:
    'B4:1 A4:1 G4:2 | B4:1 A4:1 G4:2 | G4:.5 G4:.5 G4:.5 G4:.5 A4:.5 A4:.5 A4:.5 A4:.5 | B4:1 A4:1 G4:2' },
  mary:    { title: 'Mary Had a Little Lamb', bpm: 84, bars:
    'B4:1 A4:1 G4:1 A4:1 | B4:1 B4:1 B4:2 | A4:1 A4:1 A4:2 | B4:1 B4:1 B4:2 | ' +
    'B4:1 A4:1 G4:1 A4:1 | B4:1 B4:1 B4:1 B4:1 | A4:1 A4:1 B4:1 A4:1 | G4:4' },
  cross:   { title: 'C to D crossing', bpm: 60, bars: 'C5:2 D5:2 | C5:2 D5:2 | C5:1 D5:1 C5:1 D5:1 | C5:4' },
  ode:     { title: 'Ode to Joy', bpm: 88, bars:
    'B4:1 B4:1 C5:1 D5:1 | D5:1 C5:1 B4:1 A4:1 | G4:1 G4:1 A4:1 B4:1 | B4:1.5 A4:.5 A4:2 | ' +
    'B4:1 B4:1 C5:1 D5:1 | D5:1 C5:1 B4:1 A4:1 | G4:1 G4:1 A4:1 B4:1 | A4:1.5 G4:.5 G4:2' },
  scale:   { title: 'G major scale', bpm: 72, bars:
    'G4:1 A4:1 B4:1 C5:1 | D5:1 E5:1 F#5:1 G5:1 | G5:1 F#5:1 E5:1 D5:1 | C5:1 B4:1 A4:1 G4:1' },
  twinkle: { title: 'Twinkle, Twinkle, Little Star', bpm: 88, bars:
    'G4:1 G4:1 D5:1 D5:1 | E5:1 E5:1 D5:2 | C5:1 C5:1 B4:1 B4:1 | A4:1 A4:1 G4:2 | ' +
    'D5:1 D5:1 C5:1 C5:1 | B4:1 B4:1 A4:2 | D5:1 D5:1 C5:1 C5:1 | B4:1 B4:1 A4:2 | ' +
    'G4:1 G4:1 D5:1 D5:1 | E5:1 E5:1 D5:2 | C5:1 C5:1 B4:1 B4:1 | A4:1 A4:1 G4:2' },
};
for (const t of Object.values(TUNES)) {
  t.measures = t.bars.split('|').map(bar => bar.trim().split(/\s+/).map(s => {
    const [id, beats] = s.split(':');
    return { id, beats: +beats };
  }));
  t.notes = t.measures.flat();
  t.used = [...new Set(t.notes.map(n => n.id))].sort((a, b) => NOTE[a].midi - NOTE[b].midi);
}

// Step types: read (text, optional picture and sounds to hear), breath (long-tone timer),
// finger (press the right keys on the flute), tune (listen, play along, or play it yourself).
const LESSONS = [
  { id: 'first-sound', title: 'Make your first sound', covers: 'Headjoint only', steps: [
    { type: 'read', title: 'Start with just the headjoint', text: [
      'Take the headjoint, the section with the lip plate, off the flute. With nothing to balance and no keys to press, you can give all your attention to the sound.',
      'Close the open end against your right palm. Rest the lip plate in the curve below your lower lip, with the hole facing the ceiling.'] },
    { type: 'read', title: 'Blow across the hole, not into it', figure: 'air', text: [
      'Let your lower lip cover about a third of the hole. Say “pooh” and keep the small opening your lips make.',
      'Aim the air at the far edge, as you would across the top of a bottle. If you only hear wind, keep blowing and slowly roll the headjoint towards you and away again. The note appears at one angle. Stop there.'],
      hear: [{ label: 'Hear it with the end closed', seq: [['A4', 2.5]] }, { label: 'Hear it with the end open', seq: [['A5', 2.5]] }],
      note: 'Your headjoint will sound close to these two notes, not exactly on them.' },
    { type: 'breath', title: 'Hold a long tone', text: [
      'Long tones build your sound faster than anything else. Breathe in low, so that your belly moves and your shoulders don’t, then let the air out in one steady stream.',
      'If you feel dizzy, stop and breathe normally for a minute. It’s common at first and it passes.'] },
  ] },
  { id: 'b-a-g', title: 'Play B, A and G', covers: 'Your first three notes', steps: [
    { type: 'read', title: 'Hold the whole flute', text: [
      'Put the flute together so that the hole in the lip plate lines up with the main row of keys. Hold it out to your right, close to level.',
      'Three points carry the weight: your chin, the base of your left index finger, and your right thumb underneath. Your other fingers stay curved and rest lightly on the keys.'] },
    { type: 'finger', note: 'B4', title: 'Finger a B', text: [
      'Left hand: thumb and index. Right hand: pinky on the E♭ key.',
      'That right pinky stays down for almost every note. It steadies the flute as well as helping the tuning.'] },
    { type: 'finger', note: 'A4', title: 'Add a finger for A', text: [
      'Keep the B fingering and add your left middle finger. There is an empty key between your index and middle fingers. That gap is correct.'] },
    { type: 'finger', note: 'G4', title: 'Add one more for G', text: [
      'Keep the A fingering and add your left ring finger. The more keys you close, the longer the tube and the lower the note.'] },
    { type: 'tune', tune: 'steps', title: 'Join them up', text: [
      'Move one finger at a time and keep the air going through each change.'] },
  ] },
  { id: 'hot-cross-buns', title: 'Hot Cross Buns', covers: 'B, A, G and counting', steps: [
    { type: 'read', title: 'Count before you play', figure: 'values', text: [
      'The shape of a note tells you how long it lasts. Tap your foot at a steady pace and clap the tune once before you pick up the flute.'] },
    { type: 'tune', tune: 'buns', title: 'Play Hot Cross Buns', text: [
      'Take a breath after each long G. The third bar moves twice as fast, but the beat underneath stays the same.'] },
  ] },
  { id: 'little-lamb', title: 'Mary Had a Little Lamb', covers: 'Tonguing repeated notes', steps: [
    { type: 'read', title: 'Start each note with your tongue', text: [
      'When a note repeats, your fingers don’t move, so your tongue has to mark the new start. Touch it behind your top teeth as if saying “doo”, and let the air carry on.',
      'Don’t stop the air between notes. The tongue only taps it.'],
      hear: [{ label: 'Hear four tongued Bs', seq: [['B4', .6], ['B4', .6], ['B4', .6], ['B4', .9]] }, { label: 'Hear one long B', seq: [['B4', 2.7]] }] },
    { type: 'tune', tune: 'mary', title: 'Play Mary Had a Little Lamb', text: [
      'Say “doo” on every note. This version uses only B, A and G.'] },
  ] },
  { id: 'ode-to-joy', title: 'Ode to Joy', covers: 'New notes C and D', steps: [
    { type: 'finger', note: 'C5', title: 'Lift your thumb for C', text: [
      'Start from B and take your left thumb off. Only your left index finger and right pinky stay down, so the flute can feel loose. Let your right thumb and chin hold it still.'] },
    { type: 'finger', note: 'D5', title: 'Change nearly everything for D', text: [
      'Left hand: thumb, middle and ring, with the index finger up. Right hand: index, middle and ring, with the pinky up.',
      'This is the one common note where your left index finger opens and your right pinky lifts.'] },
    { type: 'tune', tune: 'cross', title: 'Practise the crossing', text: [
      'Going from C to D, almost every finger moves at once. Go slowly enough that they all land together.'] },
    { type: 'tune', tune: 'ode', title: 'Play Ode to Joy', text: [
      'This is the first half of Beethoven’s theme. In bars 4 and 8, the dotted note lasts a beat and a half and the short note tucks in after it.'] },
  ] },
  { id: 'twinkle', title: 'Twinkle, Twinkle', covers: 'Higher notes and a scale', steps: [
    { type: 'read', title: 'Use faster air to go higher', text: [
      'Low G and middle G use the same fingers. To jump up, make the opening in your lips smaller and send the air faster. Blowing harder with a wide opening only makes the low note louder.'],
      hear: [{ label: 'Hear low G, then middle G', seq: [['G4', 1.4], ['G5', 1.8]] }] },
    { type: 'finger', note: 'E5', title: 'Finger a middle E', text: [
      'Left hand: thumb, index, middle and ring. Right hand: index, middle and pinky. With gentle air these keys play low E. Middle E needs a narrow, fast stream.'] },
    { type: 'finger', note: 'F#5', title: 'Finger F sharp', text: [
      'Left hand: thumb, index, middle and ring. Right hand: ring and pinky only.'] },
    { type: 'tune', tune: 'scale', title: 'Climb the G major scale', text: [
      'Eight notes up and eight back down. Speed the air up a little as you climb, and ease off as you come down.'] },
    { type: 'tune', tune: 'twinkle', title: 'Play Twinkle, Twinkle', text: [
      'The jump from G to D in the first bar crosses into faster air. Hear the D in your head before you play it.'] },
  ] },
];
