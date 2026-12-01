// ProductDto: { id: string, title: string, price: number, image: string (local relative path) }
const products = [
  { id: 'p1', title: 'Toy Race Car', price: 12.99, image: 'images/toy-car.svg' },
  { id: 'p2', title: 'Plush Teddy Bear', price: 19.5, image: 'images/teddy-bear.svg' },
  { id: 'p3', title: 'Building Blocks Set', price: 24.0, image: 'images/building-blocks.svg' },
  { id: 'p4', title: 'Jigsaw Puzzle Set', price: 9.75, image: 'images/puzzle-set.svg' },
];

export default Object.freeze(products.map((p) => Object.freeze(p)));
