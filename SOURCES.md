# Data and artwork

Fathom is an independent trivia game. The point scale and solo timing follow the [published rules](https://krillion.to/en/how-to-play). All prompts, response matching, and familiarity ranks are local to this project.

## Sources for the question sets

- [World countries by Mohammed Le Doze and contributors](https://github.com/mledoze/countries) supplies the country codes, names, regions, capitals, landlocked flags and borders. The adapted [atlas](data/atlas.js) is available under the [Open Database License 1.0](data/atlas-LICENSE.txt). It selects UN members, adjusts a few capital names and includes alternate seats of government. The game accepts several names and spellings for countries. Some regional definitions differ between sources.
- [The Oscar Award by Unanimad](https://www.kaggle.com/datasets/unanimad/the-oscar-award) supplies the [Academy Awards data](data/cinema.js) under CC0. Years refer to ceremonies. A leading star marks a winner. The [Academy database](https://awardsdatabase.oscars.org/) is the official reference.
- [OpenFootball](https://github.com/openfootball/worldcup.json) supplies the public-domain match data behind the [World Cup rounds](data/football.js) from 1986 to 2022.
- [US baby names collected by Hadley Wickham](https://github.com/hadley/data-baby-names) supplies historical US Social Security [name rankings](data/names.js). This game uses ten sample years from 1900 to 2008.
- Reference material for individual prompts includes [NASA](https://science.nasa.gov/solar-system/moons/facts/), the [National Park Service](https://www.nps.gov/aboutus/national-park-system.htm), [past UK prime ministers](https://www.gov.uk/government/history/past-prime-ministers), the [UK Food Standards Agency](https://www.food.gov.uk/business-guidance/download-your-allergen-icons-and-posters), and the [Unicode 15.1 emoji list](https://unicode.org/emoji/charts-15.1/full-emoji-list.html).

## Art, sound and type

The wordmark, icons, and animated submarine were drawn directly in SVG. Sound effects use Web Audio. Jersey 10 and Nunito are bundled locally through Fontsource under their respective [Jersey 10](assets/jersey-LICENSE.txt) and [Nunito](assets/nunito-LICENSE.txt) licenses.

The two original reef backgrounds were generated with the built-in OpenAI image generation tool.

<details>
<summary>Landscape art prompt</summary>

[Landscape reef](assets/reef.png)

```text
Use case: stylized-concept
Asset type: Full-bleed 16:9 landscape environmental pixel art for the background layer of a beautiful original retro arcade ocean exploration game. Generate only the underwater environment. Absolutely no text, screens, buttons, logos, borders, frames, main character, boats or submarine.
Scene: Beneath the tropical sea, looking horizontally through a rocky underwater canyon into endless deep rich blue water. Across the very top 8% is the rippling surface as seen from below, with clearly drawn, horizontal pixel clusters of shimmering light turquoise and sky blue. Luminous cyan shafts of sunlight filter diagonally down from above and fade softly into saturated cobalt water at the upper middle, then inky deep marine indigo by the bottom. A few sparse strands of little bubbles, glimmering plankton speckles. Two small schools of silhouetted blue fish to the left and right at different heights, swimming toward center. Frame ONLY the lower corners and outer left and right edges with shadowy, dramatic, asymmetric stepped volcanic rock outcroppings lush with pixel art reefs, swaying kelp, brilliant turquoise sea plants, branching pink, red and violet corals and small glowing golden tube sponges, a little orange starfish. Several atmospheric parallax silhouette layers of progressively bluer rock spires fading into the distance. The left reef slopes up to halfway up the left edge, on the right rises to a different height. Completely open big gap in the middle descending down to the very bottom like a deep blue abyss.
Composition: Wide panoramic, enchanting light, lively, inviting, high-end. The open middle 55% width of the picture is calm, empty, simple harmonious BLUE WATER, including bottom center. No details competing in this middle as we will place our own sprites over it. Beautiful colorful detailed coral reefs at the very edges and bottom corners, no overhead arch.
Style: Authentic master-crafted Japanese 16-bit console pixel art. Low resolution pixel grid look as if 480x270 scaled up with nearest neighbor. Clean intentional chunky square pixels, stepped edges, carefully designed color ramps, gorgeous saturated blue-violet palette with pops of turquoise and coral. Perfectly legible pixel clusters, no painterly outlines or realism. No humans. No UI. Landscape wide 16:9.
```
</details>

<details>
<summary>Portrait art prompt</summary>

[Portrait reef](assets/mobile.png) adapted from the landscape background

```text
Use this exact original background as a visual reference and recompose it as a TALL PORTRAIT 9:16 mobile phone game background. Preserve the handmade pixel art style, vibrant colors, blue water, ripples at top, sun rays and fish silhouettes. Recompose the colorful coral foreground cliffs with all the wonderful detail and small orange starfish now in the extreme bottom corners only. The highest corals should rise only 28% of the picture from bottom. Leave plenty of calm open blue water from top all the way down the center of the image for the game's sprites and logo which I will add separately. No text, no logo, no UI, no submarine, no people. Just the underwater background, portrait, 9:16.
```
</details>
