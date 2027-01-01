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

## The sections

| Section | Content |
|---|---|
| Learn | Surrogate Explorer, a preview of the lesson about the 3D solver, class notes and four courses |
| Book | Cover, description and chapters |
| Research | Prometheus, the papers (published, accepted and under review) and the planned work |
| Software | Tools for teaching, and the repositories |
| About, Contact | Profile, projects and links |

Each section opens with the motion that the simulation gives at its station. In Repositories, each row is drawn with the number of commits per week, counted on 31 December 2026. The counts are written in `index.html` and do not update by themselves. Private repositories are named without a link.

## Files

| Path | Content |
|---|---|
| `index.html` | All the text of the page |
| `css/style.css` | Styles |
| `js/page.js` | Menu, clock, enlarged images, embedded explorer, lesson preview, filter of repositories and button to go up |
| `js/scene.js` | The 3D scene of the cover |
| `js/quito.js` | Results of the simulation, relief and buildings, packed for the browser |
| `img/`, `fonts/`, `vendor/` | Images, typeface and three.js |

## Credits

- Relief: contains modified Copernicus DEM GLO-30 data.
- Buildings: © OpenStreetMap contributors and Overture Maps (ODbL), Microsoft Building Footprints, and Google Open Buildings 2.5D (CC BY 4.0).
- Image of the Earth in the explorer: NASA.
- [three.js](https://threejs.org), MIT licence. [Geist](https://vercel.com/font), SIL Open Font License. Brand icons from [Simple Icons](https://simpleicons.org), CC0.

The texts, photographs, class notes and book covers belong to their authors.
