// Static, developer-authored catalog (AC1). No fetch, no user input, no stock field (AC3).
// Prices are integer cents (A7). Images are local static assets served from /images/kids/.
const products = [
  { id: 'p1', title: 'Plush Bear', priceCents: 1299, image: '/images/kids/bear.svg' },
  { id: 'p2', title: 'Toy Building Blocks', priceCents: 1999, image: '/images/kids/blocks.svg' },
  { id: 'p3', title: 'Picture Story Book', priceCents: 899, image: '/images/kids/book.svg' },
  { id: 'p4', title: 'Kids Water Bottle', priceCents: 749, image: '/images/kids/bottle.svg' },
].map((product) => Object.freeze(product));

export default Object.freeze(products);
