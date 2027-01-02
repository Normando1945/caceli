# caceli

Personal web page of Carlos Celi, CACELI Education: a 3D solver for seismic waves, and the lessons, book, courses and software that explain what it computes.

![Cover of the page](img/cover.jpg)

## How to open it

Download the repository and double-click `index.html`. The page needs no installation, no server and no build step. The cover uses WebGL 2; where it is not available, a still image takes its place.

## The cover

The block is a piece of Quito of 7.0 × 3.7 × 4.0 km, with a magnitude 5.0 earthquake on the EC-34 fault computed by Prometheus, a 3D finite-difference solver. It is a possible earthquake, not a forecast. The relief, the buildings and the motion are enlarged so that they can be seen. Orange is ground that moves up, and white is ground that moves down. The view is orthographic: parallel edges stay parallel and keep their scale at any distance.

- Drag to turn the block. Use the buttons, or Ctrl and the wheel, to zoom.
- Click the ground to place a station: it shows the motion at that point and how a building would respond there.
- Each labelled station leads to a section of the page.
- Scrolling turns the block until its inside is seen, with the fault and the waves, and three steps that tell the same earthquake.
- Five phrases take turns in the title. The change looks like a broken channel, and the record of the simulated earthquake moves its strips. The pause button also stops it, and with reduced motion the change is a soft fade.

To change a phrase, edit the title or the list `#phrases` in `index.html`: three short lines, of up to 16 characters, and one sentence.

### Tremi

<img src="img/tremi.svg" width="96" alt="Tremi, an old terminal with two feet and a seismogram as its mouth">

The logo is Tremi, an old terminal with two feet. Its mouth is a seismograph: a needle writes the earthquake of one station after another. The height of each column is the largest acceleration of the simulation in that stretch of time, and the ups and downs are drawn. Its eyes follow the needle, and when the S wave arrives, Tremi jumps.

After fifteen seconds at home, Tremi goes for a walk of some ten seconds. On the cover it climbs the example building and sways with it, peeks from behind the relief, or loosens a letter of the title and puts it back. In the rest of the page it walks over the seismograms, the titles and the edges of the cards and images, and it speaks where there is room. Its place next to the name is a tight frame: to go out it breaks one side and a foot gets caught, and to come back it squeezes in. Before each walk it looks for a stretch that is free of text and buttons, so it covers neither. The pause button of the cover stops these walks and switches off the key T.

The key T sends it out from any part of the page, and T again calls it back. Where no stretch is free, it comes down the margin with its own cable. With reduced motion it does not walk: with T it appears, says something and goes.

Press Tremi and it speaks. Its alphabet is ITA2, the Baudot code of the teleprinters, with five bits per letter: a spike is a 1 and a flat line is a 0. Press the bubble, or move the mouse over it, to read the sentence. The sentences are in the list `LINES`, at the top of `js/tremi.js`; only the letters A to Z become signs, and about 23 letters fit on a narrow phone.

Tremi also keeps a secret. The clues are on the page: in what it says, and in the signs of the footer.

### The numbers

On the black of the page there are patches of numbers that come and go. They are results of the simulation: each patch is a piece of the ground of Quito, with one point every 240 m, and each number is the upward velocity of that point, in cm/s. Orange is ground that moves up and white is ground that moves down. In each section the patch shows the ground around its station. The patches only take empty places, and the pause button of the cover also stops them.

### The music

The page has four tunes of heavy metal that take turns: *One Solver to Rule Them All*, *The Fellowship of the Grid*, *The Eye of Sauron Converges* and *One Does Not Simply Remesh*. They were written for this page, note by note. `js/synth.js` plays them as a console of 16 bits did: the browser computes one short sample of each instrument, such as a distorted guitar, and plays it at other pitches. There are no sound files. The page starts silent. The button in the top right corner plays the music and shows the name of the tune. The key N, or the small button next to the name, goes to the next tune. It works only while the music sounds. On a phone the sound is some 7 dB higher, which is what its small speaker loses in the bass.

One phrase of the music lasts the same as one turn of the earthquake of the cover, and the guitars fall with its largest motion. The pause button of the cover, another tab and the open explorer silence it, and the tune then goes on from the same note. The notes are at the top of `js/music.js`.

The film of Tremi has its own music, *Minor Revisions*, and it always starts with sound. Its shots are cut on the beats, and the clock of the film is the clock of the music. Tremi speaks in its own language: each letter is five signals of the Baudot code, and those signals move the mouth and the tongue of its voice. On the page, Tremi only speaks while the music is on.

### The images that move

The covers of the book and its chapters, the eight clips of the lesson, and the small images of the papers, the courses, the programs, the repositories and the projects of Torrefuerte are animated WebP files. Each one has a still image with the same name, which stays with the pause button, with reduced motion, with the data saver of the browser and until the image is in view. To change one, replace both files: `chapter1.webp` and `chapter1_move.webp`, for example.

The small images take turns: two at a time, one round each. The one under the pointer keeps moving. The length of one round, in seconds, is in `data-secs`. They are drawings of the idea of each work, not results: they have no axes and no values. They use three ramps of sixteen tones and an orthographic view, with no vanishing point, like the covers of the chapters. The real image of a repository appears when its row opens, and the one of a program when it is enlarged (`data-full`).

## The sections

| Section | Content |
|---|---|
| Learn | Surrogate Explorer, a preview of the lesson about the 3D solver, class notes and four courses |
| Book | Cover, description and chapters |
| Research | Prometheus, the papers (accepted, under review and published) and the planned work |
| Software | Tools for teaching, and the repositories |
| Ladruño | The research group, its people and the works in common |
| Torrefuerte | The structural engineering firm: three projects and what the firm does |
| About, Contact | Profile, projects and links |

Each section opens with the motion that the simulation gives at its station. In Repositories, each row is drawn with the number of commits per week, counted on 31 December 2026. The counts are written in `index.html` and do not update by themselves. Private repositories are named without a link.

## Files

| Path | Content |
|---|---|
| `index.html` | All the text of the page |
| `css/style.css` | Styles |
| `js/page.js` | Menu, clock, enlarged images, images that move, embedded explorer, lesson preview, filter of repositories and button to go up |
| `js/scene.js` | The 3D scene of the cover |
| `js/cover.js` | The phrases of the cover |
| `js/tremi.js` | Tremi: how it is drawn, its walks and its language |
| `js/digits.js` | The patches of numbers |
| `js/origin.js` | The secret of Tremi, a short film: its text, its shots and their order |
| `js/set.js` | The 3D sets of the film |
| `js/synth.js` | The console of 16 bits: the instruments, the writing of the scores and the voice of Tremi |
| `js/music.js` | The four tunes of the page, the button and the key N |
| `js/reel.js` | The music of the film and its player |
| `js/quito.js` | Results of the simulation, relief and buildings, packed for the browser |
| `img/`, `fonts/`, `vendor/` | Images, the typeface and three.js |

## Credits

- Relief: contains modified Copernicus DEM GLO-30 data.
- Buildings: © OpenStreetMap contributors and Overture Maps (ODbL), Microsoft Building Footprints, and Google Open Buildings 2.5D (CC BY 4.0).
- Image of the Earth in the explorer: NASA.
- [three.js](https://threejs.org), MIT licence. [Departure Mono](https://departuremono.com), SIL Open Font License. Brand icons from [Simple Icons](https://simpleicons.org), CC0.

The texts, photographs, class notes and book covers belong to their authors. The logo of Ladruño belongs to the [research group](https://ladruno.com), and the logo of Torrefuerte belongs to the [firm](https://torrefuerte.ec). On this page the logo is drawn in pixels, with the same shape. The images of the three projects are drawings made from photographs of each building: they are not plans or results.
