// The made-up product and companies that blocks and templates use as sample content. The agent
// rules list them, so an agent can search a project for what it still has to replace, and the
// registry build fails if one of them no longer appears in a source. Names that are also words or
// item names (Monolith, Parallax) are left out, because a search for them finds real code.
export const sampleProduct = "Kite"
export const sampleCompanies = ["Fernhill", "Northpeak", "Lumio", "Kestrel", "Brightline", "Tidewater"]
// The made-up places and makers that the blocks with photos are about.
export const samplePlaces = ["Ostra", "Hollow Pines", "Alder Row", "Fellwalk"]
export const sampleNames = [sampleProduct, ...sampleCompanies, ...samplePlaces]
