// Static, frozen dummy catalog. Images are local assets under public/images (no remote URLs).
const products = [
  { id: 'p1', title: 'Teddy Bear', priceCents: 1299, image: 'images/teddy-bear.svg', imageAlt: 'Brown teddy bear plush toy' },
  { id: 'p2', title: 'Building Blocks Set', priceCents: 1999, image: 'images/building-blocks.svg', imageAlt: 'Colorful stack of building blocks' },
  { id: 'p3', title: 'Toy Race Car', priceCents: 899, image: 'images/toy-car.svg', imageAlt: 'Blue toy race car' },
  { id: 'p4', title: 'Jigsaw Puzzle', priceCents: 1549, image: 'images/puzzle-set.svg', imageAlt: 'Four-piece colorful jigsaw puzzle' },
].map((p) => Object.freeze(p));

export default Object.freeze(products);
