// Scenes: sets of photos for sites that sell with pictures. Each set is one art direction across
// every shape a page needs, so a site built from one set looks like it was shot by one photographer.
// The sets differ on purpose, from film-grain hospitality to flash-lit studio colour to abstract
// glass, so they suit any stack and any look, FreeUI's or not. AI-generated and free under CC0.
//
// `pnpm photos` generates what is missing into .photos/ and encodes the WebP files in
// public/images/scenes/<set>/<id>.webp, plus <id>-night.webp for a photo with a night version.
// Keep it pure data (no imports): the site, the scripts and the agent rules all read it.

export type PhotoAspect = "21:9" | "16:9" | "3:2" | "4:3" | "1:1" | "9:16"

export type Photo = {
  /** kebab-case, unique in its set. Also the file name. */
  id: string
  aspect: PhotoAspect
  /** Alt text for when the photo carries meaning. Blocks treat most photos as decoration. */
  alt: string
  /** What the photo is for on a page, for people and agents choosing one. */
  use: string
  /** The shot, after the set's art direction. */
  prompt: string
  /** The same shot at night, for dark mode. Generated from this photo, so the two match. */
  night?: string
}

export type PhotoSet = {
  /** kebab-case, unique. Also the folder name. */
  id: string
  title: string
  description: string
  /** The kinds of site it suits, for people and agents choosing a set. */
  suits: string[]
  /** Three or four words on the look, shown with the set. */
  mood: string
  /** The art direction every prompt in the set starts with. */
  style: string
  photos: Photo[]
}

export const PHOTO_ROOT = "/images/scenes"

/** Where a photo is served from, or its night version with night set. */
export const photoPath = (set: string, id: string, night = false) =>
  `${PHOTO_ROOT}/${set}/${id}${night ? "-night" : ""}.webp`

/** The width each shape is encoded at: wide shots fill a screen, the rest sit in a column. */
export const encodeWidth: Record<PhotoAspect, number> = {
  "21:9": 2400,
  "16:9": 2400,
  "3:2": 1600,
  "4:3": 1600,
  "1:1": 1200,
  "9:16": 1080,
}

const quiet =
  "One single photograph that fills the whole frame: not a collage, grid, diptych, contact sheet, or book or magazine spread, no borders. No text, no letters, no signs, no logos, no watermarks."

export const photoSets: PhotoSet[] = [
  {
    id: "coastal-kitchen",
    title: "Coastal kitchen",
    description: "A small seasonal seafood restaurant on a rocky coast: the room, the plates, the kitchen and the harbour.",
    suits: ["Restaurant", "Café", "Wine bar", "Bakery", "Food brand"],
    mood: "Natural light, film grain, muted",
    style: `Editorial food and interior photography for a small seasonal seafood restaurant on a rocky Atlantic coast. Natural daylight, soft shadows, a muted palette of chalk white, sea grey, olive and warm oak. Shot on a medium-format film camera, fine grain, true colours, nothing glossy. ${quiet} No faces.`,
    photos: [
      {
        id: "dining-room",
        aspect: "21:9",
        alt: "A lime-washed dining room with oak tables laid with linen, beside a long window onto a grey sea.",
        use: "The first screen, full bleed. Calm on the left third for words.",
        prompt: "A wide view of the dining room: lime-washed walls, oak tables laid with linen and grey stoneware, a long window onto a grey sea, late morning light falling across the floor. The left third of the frame is quiet wall and floor.",
        night: "Turn this into the same room during evening service: candles on the tables, warm low lamps, the sea dark blue beyond the window, two diners as soft out-of-focus silhouettes. Keep the layout and camera position exactly the same.",
      },
      {
        id: "window-table",
        aspect: "9:16",
        alt: "A table by the window with a glass of white wine and bread, the sea behind.",
        use: "The first screen on phones, in place of the dining room.",
        prompt: "A tall view of one table by the window: a glass of white wine, a torn loaf on a board, a linen napkin, the grey sea and a rocky headland behind, soft morning light. Quiet space in the lower half.",
      },
      {
        id: "oysters",
        aspect: "4:3",
        alt: "Oysters on crushed ice with lemon on a grey stoneware plate.",
        use: "A dish in a card or tile.",
        prompt: "Six oysters on crushed ice with lemon halves on a grey stoneware plate, shot from above at a slight angle on a pale oak table, soft side light.",
      },
      {
        id: "grilled-fish",
        aspect: "4:3",
        alt: "A whole grilled fish with herbs and charred lemon, from above.",
        use: "A dish in a card or tile.",
        prompt: "A whole grilled sea bream with green herbs, olive oil and a charred lemon on a speckled stoneware platter, shot straight down on a weathered oak table.",
      },
      {
        id: "plating",
        aspect: "4:3",
        alt: "A cook's hands placing herbs on a plate at the kitchen pass.",
        use: "How the food is made: a step, a story or an about section.",
        prompt: "Close view of a cook's hands placing a sprig of herbs on a plate of scallops at a steel kitchen pass, sleeves rolled, no face in frame, warm kitchen light.",
      },
      {
        id: "bread-and-oil",
        aspect: "3:2",
        alt: "Sourdough bread and a dish of olive oil on an oak board.",
        use: "Beside words in an image-and-text row.",
        prompt: "A dark-crusted sourdough loaf, two thick slices, and a small dish of green olive oil on an oak board, window light from the left, crumbs on the table.",
      },
      {
        id: "kitchen",
        aspect: "3:2",
        alt: "An open kitchen with copper pans and steam rising from the stove.",
        use: "Beside words in an image-and-text row.",
        prompt: "An open restaurant kitchen seen from the dining room: copper pans hanging, steam rising from the stove, tiled wall, a cook seen from behind at the far end, soft light.",
      },
      {
        id: "harbour",
        aspect: "21:9",
        alt: "Small fishing boats moored in a stone harbour at dawn.",
        use: "A quiet wide band between sections, or behind a closing call to action.",
        prompt: "A stone harbour at dawn with three small wooden fishing boats moored on still water, a low grey sky with a little pink at the horizon, very calm and empty.",
        night: "Turn this into the same harbour late in the evening: deep blue sky, a few warm lights along the quay reflected in the water. Keep the layout and camera position exactly the same.",
      },
      {
        id: "glasses",
        aspect: "1:1",
        alt: "Two glasses of white wine on a table in evening light.",
        use: "A square card, or a social image.",
        prompt: "Two stemmed glasses of pale white wine and a small bowl of olives on a linen-covered table, low golden evening light, shallow depth of field.",
      },
    ],
  },
  {
    id: "pine-cabins",
    title: "Pine cabins",
    description: "A small hotel of timber cabins in a northern pine forest by a lake: the cabins, the rooms, the sauna and the water.",
    suits: ["Hotel", "Cabins", "Retreat", "Spa", "Travel"],
    mood: "Quiet, forest green, overcast",
    style: `Quiet hospitality photography for a small hotel of dark timber cabins in a northern pine forest beside a lake. Soft overcast light or low golden sun, a palette of pine green, moss, charcoal timber, undyed linen and warm amber. Shot on 35mm film, fine grain, natural colours. ${quiet} No faces.`,
    photos: [
      {
        id: "cabin-by-the-lake",
        aspect: "21:9",
        alt: "A dark timber cabin among pines at the edge of a still lake.",
        use: "The first screen, full bleed. Calm on the left third for words.",
        prompt: "A wide view of a single dark timber cabin with a large window among tall pines at the edge of a still lake, soft overcast morning, mist over the water. The left third of the frame is water and mist.",
        night: "Turn this into the same scene at blue hour: the cabin window glowing warm amber, the lake dark and still, a deep blue sky above the pines. Keep the layout and camera position exactly the same.",
      },
      {
        id: "cabin-in-the-pines",
        aspect: "9:16",
        alt: "A timber cabin between tall pine trunks.",
        use: "The first screen on phones.",
        prompt: "A tall view of a dark timber cabin between tall straight pine trunks, a path of pine needles leading to the door, soft light through the trees. Quiet space in the lower half.",
      },
      {
        id: "bedroom",
        aspect: "4:3",
        alt: "A bed made with linen under a wide window onto the forest.",
        use: "A room in a card or tile.",
        prompt: "A simple bedroom inside a cabin: a low bed made with undyed linen, a wool throw, a wide window onto pine forest, pale timber walls, soft daylight.",
      },
      {
        id: "sauna",
        aspect: "4:3",
        alt: "A wooden sauna on the shore with steam drifting over the lake.",
        use: "Something to do there, in a card or tile.",
        prompt: "A small wooden sauna hut on the lake shore with a wooden ladder into the water and steam drifting over the lake, early morning.",
      },
      {
        id: "breakfast",
        aspect: "4:3",
        alt: "A breakfast tray with bread, berries and coffee on a timber table.",
        use: "What is included, in a card or tile.",
        prompt: "A breakfast tray on a timber table by a window: rye bread, butter, a bowl of blueberries, a pot of coffee and a ceramic cup, soft side light.",
      },
      {
        id: "jetty",
        aspect: "3:2",
        alt: "A wooden jetty reaching into a misty lake at dawn.",
        use: "Beside words in an image-and-text row.",
        prompt: "A narrow wooden jetty reaching into a misty lake at dawn, pine-covered shore on the far side, completely still water.",
      },
      {
        id: "fireplace",
        aspect: "3:2",
        alt: "A reading chair beside a lit wood stove.",
        use: "Beside words in an image-and-text row.",
        prompt: "A wool reading chair beside a black wood stove with a fire lit, a stack of firewood and an open book on a stool, warm low light.",
      },
      {
        id: "forest",
        aspect: "21:9",
        alt: "A misty pine forest.",
        use: "A quiet wide band between sections, or behind a closing call to action.",
        prompt: "A wide view into a misty pine forest, straight trunks fading into fog, moss on the ground, very calm.",
        night: "Turn this into the same forest at night under moonlight: cool blue light between the trunks, the fog faintly lit. Keep the layout and camera position exactly the same.",
      },
      {
        id: "mug",
        aspect: "1:1",
        alt: "A ceramic mug of coffee on a windowsill with pines outside.",
        use: "A square card, or a social image.",
        prompt: "A handmade ceramic mug of coffee steaming on a timber windowsill, blurred pines outside, soft morning light.",
      },
    ],
  },
  {
    id: "townhouses",
    title: "Townhouses",
    description: "A small row of new brick townhouses on a leafy street: the street, the rooms, the stair and the garden.",
    suits: ["Real estate", "Architect", "Developer", "Interiors"],
    mood: "Warm brick, oak, crafted",
    style: `Architectural and interior photography for a small development of new pale brick townhouses on a leafy city street: the street fronts, and the calm rooms inside. Straight verticals, soft daylight, a palette of pale brick, sage, oak, plaster white and black steel window frames. Fine grain, natural colours. ${quiet} No people.`,
    photos: [
      {
        id: "street",
        aspect: "21:9",
        alt: "A row of new pale brick townhouses behind young trees on a quiet street.",
        use: "The first screen, full bleed. Calm on the left third for words.",
        prompt: "A wide straight-on view of a row of five new pale brick townhouses with tall black steel windows behind young trees on a quiet street, soft morning light. The left third of the frame is trees and pavement.",
        night: "Turn this into the same street at dusk: the windows lit warm, street lamps on, a deep blue sky. Keep the layout and camera position exactly the same.",
      },
      {
        id: "front-door",
        aspect: "9:16",
        alt: "A front door of oak in a pale brick wall, with a step and a planter.",
        use: "The first screen on phones.",
        prompt: "A tall view of one townhouse front: an oak front door set in pale brick, a stone step, a planter of grasses, a tall window above. Quiet space in the lower half.",
      },
      {
        id: "kitchen",
        aspect: "4:3",
        alt: "A kitchen with oak cabinets, a stone counter and doors to the garden.",
        use: "A room or a plan in a card or tile.",
        prompt: "A kitchen with oak cabinets, a pale stone counter and steel-framed glass doors open onto a small garden, soft daylight, nothing on the counters but a bowl of lemons.",
      },
      {
        id: "living-room",
        aspect: "4:3",
        alt: "A living room with a tall window, a sofa and oak floors.",
        use: "A room or a plan in a card or tile.",
        prompt: "A living room with a tall steel-framed window onto trees, a linen sofa, oak floorboards, plaster walls, a few books, soft daylight.",
      },
      {
        id: "stair",
        aspect: "4:3",
        alt: "An entrance hall with an oak staircase, lit from a skylight above.",
        use: "A detail of how the homes are built.",
        prompt: "A wide, low view along an entrance hall with an oak floor: on the right the first steps of an oak staircase with a thin steel handrail rise out of frame, on the left a long plaster wall lit by a skylight, strong soft light and shadow.",
      },
      {
        id: "garden",
        aspect: "3:2",
        alt: "A small walled garden with a terrace of pale stone.",
        use: "Beside words in an image-and-text row.",
        prompt: "A small private walled garden behind a townhouse: a pale stone terrace, ornamental grasses, a small tree, the brick back wall of the house with large glass doors.",
      },
      {
        id: "bedroom",
        aspect: "3:2",
        alt: "A bedroom under a sloping ceiling with a roof window.",
        use: "Beside words in an image-and-text row.",
        prompt: "A calm bedroom under a sloping ceiling with a roof window, a bed made with white linen, an oak floor, soft daylight.",
      },
      {
        id: "brickwork",
        aspect: "21:9",
        alt: "Pale brickwork and the edge of a black steel window.",
        use: "A quiet wide band between sections, or behind a closing call to action.",
        prompt: "A close wide view of pale handmade brickwork in a long bond with the edge of a black steel window frame, raking afternoon light across the texture.",
        night: "Turn this into the same wall at night, lit warm from the window beside it and by a wall lamp out of frame. Keep the layout and camera position exactly the same.",
      },
      {
        id: "materials",
        aspect: "1:1",
        alt: "Samples of brick, oak, stone and a brass handle on a table.",
        use: "A square card about materials, or a social image.",
        prompt: "Material samples laid out on a plaster-coloured table: a pale brick, an oak offcut, a piece of pale limestone and a brass door handle, soft top light.",
      },
    ],
  },
  {
    id: "upland",
    title: "Upland",
    description: "A small maker of walking gear for upland hills: the hills, the walkers, the gear and the workshop.",
    suits: ["Outdoor gear", "Clothing", "Maker", "Tours"],
    mood: "Moody hills, wool, weathered",
    style: `Outdoor lifestyle and product photography for a small brand that makes walking gear for upland hills. Overcast northern light and wind, a palette of heather, slate, bracken orange, wool grey and deep green. Shot on 35mm film, fine grain, natural colours. ${quiet} No logos on any product, no faces: people only from behind or far away.`,
    photos: [
      {
        id: "ridge",
        aspect: "21:9",
        alt: "A walker far off on a grassy ridge under a wide grey sky.",
        use: "The first screen, full bleed. Calm on the left third for words.",
        prompt: "A wide view of a long grassy ridge with bracken and heather, one walker very small and far off on the path, a wide grey sky with moving cloud. The left third of the frame is open sky and hillside.",
        night: "Turn this into the same ridge at dusk: the sky deep blue with a last band of orange, the hill dark, the walker a small silhouette with a head torch. Keep the layout and camera position exactly the same.",
      },
      {
        id: "path-in-mist",
        aspect: "9:16",
        alt: "A walker seen from behind on a stony path climbing into mist.",
        use: "The first screen on phones.",
        prompt: "A tall view of a walker seen from behind in a wool jacket and canvas pack on a stony path climbing into mist, heather on both sides. Quiet space in the lower half.",
      },
      {
        id: "jacket",
        aspect: "4:3",
        alt: "A waxed cotton jacket hanging on a wooden peg against a plaster wall.",
        use: "A product in a card or tile.",
        prompt: "A waxed cotton walking jacket in deep green hanging on a wooden peg against a pale plaster wall, soft window light, no logos or labels.",
      },
      {
        id: "pack",
        aspect: "4:3",
        alt: "A canvas rucksack resting on a lichen-covered rock.",
        use: "A product in a card or tile.",
        prompt: "A grey canvas rucksack with leather straps resting on a lichen-covered rock on a hillside, soft overcast light, no logos or labels.",
      },
      {
        id: "boots",
        aspect: "4:3",
        alt: "Leather walking boots on wet stone.",
        use: "A product in a card or tile.",
        prompt: "A pair of brown leather walking boots, a little muddy, standing on wet slate stones beside a stream, soft light, no logos or labels.",
      },
      {
        id: "flask",
        aspect: "3:2",
        alt: "An enamel flask and mug on a rock, steam rising.",
        use: "Beside words in an image-and-text row.",
        prompt: "An enamel flask and a steaming enamel mug on a flat rock, a wool glove beside them, hills soft in the background.",
      },
      {
        id: "workshop",
        aspect: "3:2",
        alt: "A workshop table with wool cloth, paper patterns and shears.",
        use: "How the gear is made: a story or an about section.",
        prompt: "A workshop cutting table with rolls of grey wool cloth, brown paper patterns, heavy shears and chalk, window light, a sewing machine at the edge of the frame.",
      },
      {
        id: "moor",
        aspect: "21:9",
        alt: "Rolling moorland under a low grey sky.",
        use: "A quiet wide band between sections, or behind a closing call to action.",
        prompt: "Rolling moorland of heather and pale grass under a low grey sky, a dry-stone wall running across the land, very calm.",
        night: "Turn this into the same moor at dusk under a deep blue sky with the last light on the horizon. Keep the layout and camera position exactly the same.",
      },
      {
        id: "map-and-compass",
        aspect: "1:1",
        alt: "A folded paper map and a compass on a wool blanket.",
        use: "A square card, or a social image.",
        prompt: "A folded paper walking map with contour lines but no readable words, a brass compass and a pencil on a grey wool blanket, soft light.",
      },
    ],
  },
  {
    id: "colour-studio",
    title: "Colour studio",
    description: "Everyday objects shot as heroes on saturated paper backdrops with hard flash: for shops and brands that want to be loud.",
    suits: ["Online shop", "Beauty", "Drinks brand", "Streetwear", "Agency"],
    mood: "Saturated, hard flash, playful",
    style: `Bold commercial still-life photography in a studio. Objects on seamless paper backdrops in saturated flat colours (tomato red, cobalt blue, acid yellow, bubblegum pink), lit by a single hard flash that casts crisp graphic shadows. Clean, glossy, pop-art energy, high contrast, sharp focus. Unbranded objects only. ${quiet} No people.`,
    photos: [
      {
        id: "stage",
        aspect: "21:9",
        alt: "A glass bottle and a sculptural orange on stepped blocks before a cobalt-blue backdrop.",
        use: "The first screen, full bleed. Calm on the left third for words.",
        prompt: "A wide studio set: stepped geometric plinths in tomato red on a seamless cobalt-blue paper backdrop, an unlabelled glass bottle and a single orange standing on the plinths in the right two thirds, hard flash from the left throwing long crisp shadows. The left third is plain blue backdrop.",
        night: "Turn this into the same set lit at night by coloured gels, magenta and deep blue, with a dark backdrop and the objects glowing at their edges. Keep the layout and camera position exactly the same.",
      },
      {
        id: "stack",
        aspect: "9:16",
        alt: "A tall stack of coloured objects balanced on each other against yellow paper.",
        use: "The first screen on phones.",
        prompt: "A tall balanced stack of unbranded objects: a pink soap bar, a blue ceramic cup, a red apple and a small glass bottle, on acid-yellow seamless paper, hard flash, crisp shadow. Quiet backdrop in the lower half.",
      },
      {
        id: "sneaker",
        aspect: "4:3",
        alt: "A white unbranded sneaker floating over a red backdrop.",
        use: "A product in a card or tile.",
        prompt: "A plain white unbranded sneaker caught mid-air above a tomato-red paper backdrop, its hard shadow on the paper below, crisp flash light.",
      },
      {
        id: "bottles",
        aspect: "4:3",
        alt: "Three unlabelled cosmetic bottles on pink paper.",
        use: "A product in a card or tile.",
        prompt: "Three unlabelled cosmetic bottles of different heights in frosted glass on bubblegum-pink paper, hard flash from the right, graphic shadows.",
      },
      {
        id: "splash",
        aspect: "3:2",
        alt: "Orange slices splashing into a glass of water on blue.",
        use: "Beside words in an image-and-text row.",
        prompt: "Orange slices dropping into a tall glass of sparkling water with a frozen splash, cobalt-blue backdrop, high-speed flash, droplets in the air.",
      },
      {
        id: "candy",
        aspect: "1:1",
        alt: "Hard sweets scattered on yellow paper, shot from above.",
        use: "A square card, or a social image.",
        prompt: "Brightly coloured hard sweets and a few scattered gummies on acid-yellow paper, shot straight from above, hard flash shadows.",
      },
    ],
  },
  {
    id: "night-city",
    title: "Night city",
    description: "Rain-wet streets, neon and late trains, shot like a film still: for bars, music, events, games and night-time brands.",
    suits: ["Bar", "Club", "Music", "Events", "Games", "Tech launch"],
    mood: "Cinematic, neon, rain",
    style: `Cinematic night photography in a dense Asian-style city after rain. Neon reflections on wet asphalt, teal and magenta light, deep shadows, light haze, shot on an anamorphic lens with soft bloom, colour graded like a film still. Signs are glowing shapes and blurred colour only. ${quiet} No faces.`,
    photos: [
      {
        id: "crossing",
        aspect: "21:9",
        alt: "A rain-wet street crossing at night washed in neon light.",
        use: "The first screen, full bleed. Calm on the left third for words.",
        prompt: "A wide empty street crossing at night after rain, neon light in teal and magenta reflected in puddles, a lone umbrella silhouette in the right third, light haze. The left third is dark wet asphalt and shadow.",
      },
      {
        id: "alley",
        aspect: "9:16",
        alt: "A narrow alley at night with glowing lanterns and steam.",
        use: "The first screen on phones.",
        prompt: "A tall view down a narrow alley at night, glowing lanterns and blurred neon shapes, steam rising from a vent, wet stone underfoot. Dark quiet space in the lower half.",
      },
      {
        id: "bar",
        aspect: "4:3",
        alt: "A cocktail on a bar counter lit in magenta.",
        use: "A drink or a venue in a card or tile.",
        prompt: "A cocktail in a heavy crystal glass on a dark bar counter, magenta and teal light glinting through ice, bottles blurred behind, smoky haze.",
      },
      {
        id: "train",
        aspect: "4:3",
        alt: "A late train passing in a streak of light.",
        use: "An event or a story in a card or tile.",
        prompt: "An elevated train passing at night as a long streak of light, rain falling through neon glow, long exposure.",
      },
      {
        id: "window",
        aspect: "3:2",
        alt: "Rain on a window with city lights blurred behind.",
        use: "Beside words in an image-and-text row.",
        prompt: "Rain drops on a window glass, the city behind melted into soft teal and magenta bokeh, a warm lamp reflected faintly.",
      },
      {
        id: "neon-tube",
        aspect: "1:1",
        alt: "A bent neon tube glowing against a dark wall.",
        use: "A square card, or a social image.",
        prompt: "A single bent neon tube forming an abstract loop, glowing magenta against a dark rough concrete wall, soft haze around it.",
      },
    ],
  },
  {
    id: "glass-forms",
    title: "Glass forms",
    description: "Abstract shapes of frosted glass, light and soft colour: a backdrop for software, AI and finance that is not a gradient blob.",
    suits: ["SaaS", "AI product", "Fintech", "App", "Developer tool"],
    mood: "Abstract, frosted, luminous",
    style: `Abstract 3D still life rendered photorealistically: frosted and clear glass forms, soft curved ribbons and smooth spheres, caustic light, subtle iridescence, a soft pale studio background. Minimal, calm, precise, with large areas of quiet space. ${quiet} No people.`,
    photos: [
      {
        id: "ribbon",
        aspect: "21:9",
        alt: "A frosted glass ribbon curving through soft light.",
        use: "The first screen, full bleed. Calm on the left third for words.",
        prompt: "A wide composition of a single long frosted glass ribbon curving through space in the right two thirds, catching soft blue and violet caustic light on a pale warm-grey background. The left third is empty soft background.",
        night: "Turn this into the same glass ribbon on a near-black background, lit from within in cool blue and violet so its edges glow. Keep the layout and camera position exactly the same.",
      },
      {
        id: "column",
        aspect: "9:16",
        alt: "Stacked glass discs forming a tall column in soft light.",
        use: "The first screen on phones.",
        prompt: "A tall column of stacked frosted glass discs, slightly offset, soft caustic light, pale background. Quiet space in the lower half.",
      },
      {
        id: "spheres",
        aspect: "4:3",
        alt: "Clear and frosted glass spheres resting together.",
        use: "A feature in a card or tile.",
        prompt: "Three spheres, one clear glass, one frosted, one iridescent, resting together on a pale surface, soft shadows and caustics.",
      },
      {
        id: "prism",
        aspect: "4:3",
        alt: "A glass prism splitting light into a soft spectrum.",
        use: "A feature in a card or tile.",
        prompt: "A triangular glass prism on a pale surface splitting a beam of light into a soft spectrum across the background.",
      },
      {
        id: "waves",
        aspect: "3:2",
        alt: "Rippled frosted glass in layered waves.",
        use: "Beside words in an image-and-text row.",
        prompt: "Layered sheets of rippled frosted glass in gentle waves, soft light passing through, pale blue and warm white.",
      },
      {
        id: "orb",
        aspect: "1:1",
        alt: "A single glowing glass orb.",
        use: "A square card, an app icon backdrop or a social image.",
        prompt: "A single frosted glass orb glowing softly from within on a pale background, centred, quiet.",
      },
    ],
  },
  {
    id: "sunlit-studio",
    title: "Sunlit studio",
    description: "Plaster walls, linen, leaf shadows and warm sand tones in bright morning sun: for wellness, skincare, clinics and slow living.",
    suits: ["Wellness", "Skincare", "Yoga studio", "Clinic", "Ceramics"],
    mood: "Bright, warm, soft shadows",
    style: `Bright, airy lifestyle photography in a Mediterranean-style studio. Lime plaster walls, raw linen, travertine and terracotta, palm leaf shadows cast by low morning sun. A palette of sand, warm white, clay and sage. Soft focus edges, gentle contrast, calm. ${quiet} No faces.`,
    photos: [
      {
        id: "plaster-room",
        aspect: "21:9",
        alt: "A bright plaster room with a linen daybed and palm shadows on the wall.",
        use: "The first screen, full bleed. Calm on the left third for words.",
        prompt: "A wide bright room with curved lime-plaster walls, a low linen daybed and a terracotta vase with a branch in the right two thirds, palm leaf shadows across the wall from morning sun. The left third is plain sunlit wall.",
        night: "Turn this into the same room in the evening, lit by a warm paper lamp and candles, the walls glowing amber, the window dark blue. Keep the layout and camera position exactly the same.",
      },
      {
        id: "arch",
        aspect: "9:16",
        alt: "A plaster archway with a sage plant and sunlight on the floor.",
        use: "The first screen on phones.",
        prompt: "A tall view through a plaster archway, a sage-green plant in a clay pot, a band of sunlight across a travertine floor. Quiet space in the lower half.",
      },
      {
        id: "bottles",
        aspect: "4:3",
        alt: "Amber glass skincare bottles on travertine with leaf shadows.",
        use: "A product in a card or tile.",
        prompt: "Three unlabelled amber glass dropper bottles on a travertine block, palm leaf shadows falling across them, warm sun.",
      },
      {
        id: "towels",
        aspect: "4:3",
        alt: "Folded linen towels and a stone bowl.",
        use: "A treatment or a room in a card or tile.",
        prompt: "Folded sand-coloured linen towels beside a stone bowl of water with a floating leaf, soft sunlight on a plaster ledge.",
      },
      {
        id: "mat",
        aspect: "3:2",
        alt: "A rolled practice mat on a wooden floor in morning sun.",
        use: "Beside words in an image-and-text row.",
        prompt: "A rolled clay-coloured practice mat and a linen cushion on a pale wooden floor, long morning sun and window shadows.",
      },
      {
        id: "vase",
        aspect: "1:1",
        alt: "A clay vase with dried grasses against a plaster wall.",
        use: "A square card, or a social image.",
        prompt: "A handmade clay vase with dried pampas grass against a warm plaster wall, a sharp leaf shadow beside it.",
      },
    ],
  },
]

/** Every photo with its set, in order. */
export const allPhotos = photoSets.flatMap((set) => set.photos.map((photo) => ({ set, photo })))
