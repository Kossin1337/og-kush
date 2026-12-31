/** Carbon takes the terpene's own colour. Hydrogen and oxygen stay the same on every page. */
export const elementColor = (element: string, carbon: string): string =>
  element === 'C' ? carbon : element === 'H' ? '#f8fcf5' : '#d9541e'
