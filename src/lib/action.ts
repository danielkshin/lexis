export const action = (fn: () => unknown) => (e: React.MouseEvent) => {
  e.preventDefault();
  fn();
};
