// The made-up product and companies that blocks and templates use as sample content. The agent
// rules list them, so an agent can search a project for what it still has to replace, and the
// registry build fails if one of them no longer appears in a source. Names that are also words or
// item names (Monolith, Parallax) are left out, because a search for them finds real code.
export const sampleProduct = "Kite"
export const sampleCompanies = ["Fernhill", "Northpeak", "Lumio", "Kestrel", "Brightline", "Tidewater"]
export const sampleNames = [sampleProduct, ...sampleCompanies]
