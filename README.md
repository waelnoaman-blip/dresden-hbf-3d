# Dresden Hauptbahnhof in 3D

Walk through Dresden's main station in your browser, on a phone or a computer.

**[Open the model](https://waelnoaman-blip.github.io/dresden-hbf-3d/)**

<p><a href="https://waelnoaman-blip.github.io/dresden-hbf-3d/">
  <img src="docs/morning.jpg" width="24%" alt="Main entrance in the morning">
  <img src="docs/halls.jpg" width="24%" alt="Dome hall and long hall">
  <img src="docs/main-hall.jpg" width="24%" alt="Main hall with trains">
  <img src="docs/evening.jpg" width="24%" alt="The station in the evening">
</a></p>

The four pictures are from a film made with the model. Light, sky and the distant town are more elaborate there than in the live page.

## What you can do

- Walk through halls, passages and platforms, or look at the station from outside
- Take the roof off or cut the building open at any height
- Find a way between entrances, platforms and shops, step-free if you need it, and walk it
- Look up shops and services with their opening hours
- Lay the aerial photo over the model and compare
- Switch between day and night, English and German

![A route from the main entrance to platform 7](docs/route.jpg)

## How accurate is it?

Good for finding your way and seeing the place. It is not a survey plan, and nothing has been checked on site.

| Part | Based on |
|---|---|
| Heights, roof shape, terrain | Laser scan of the Saxon survey office (GeoSN), winter 2024 |
| Ground, road markings, trees, cars | GeoSN aerial photos, March and April 2024 |
| Outlines, tracks, platforms, stairs, lifts, streets | OpenStreetMap, 21 December 2026 |
| Shops and opening hours | Deutsche Bahn's list for the station, 22 December 2026 |
| Long hall, forecourt, neighbouring facades | Modelled by eye after photos |
| Shop interiors, posters, furniture, trains, people, light at night | Typical or invented |

The **i** button in the model shows the full list with tolerances and known gaps.

## How it works

The page uses [three.js](https://threejs.org/) and plain JavaScript, without a framework. It is about 5 MB in total and loads nothing from other servers.

The browser builds the geometry from small data files. Sky light, sunlight bounces and lamp light were calculated beforehand with a small path tracer and are stored with the data.

| Path | Content |
|---|---|
| `source/` | The program in numbered parts |
| `app.js` | Joined from `source/` with `node build.mjs` |
| `data/`, `img/` | Station, surroundings, light, people, ground pictures |
| `lib/`, `fonts/` | three.js and Fira Sans |

The raw survey files and the scripts that prepared `data/` and `img/` are not part of this repository.

To run it on your own computer:

```
git clone https://github.com/waelnoaman-blip/dresden-hbf-3d.git
cd dresden-hbf-3d
python3 -m http.server
```

Then open <http://localhost:8000>.

## Sources and licences

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL
- Survey data © GeoSN, [dl-de/by-2-0](https://www.govdata.de/dl-de/by-2-0), changed
- Idea: the [Hamburg Hbf model](https://hbf.hamburg/) by Yanik Recke

Details for every part are in [THIRD-PARTY.md](THIRD-PARTY.md). No licence has been chosen for the program code yet.

This is an independent project, not connected with Deutsche Bahn. It is not a navigation or safety aid.
