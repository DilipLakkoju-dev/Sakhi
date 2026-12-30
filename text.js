// One block per paragraph. x, y = top-left corner, width = how wide it may be.
// All three are percentages of the screen: x 0 is the left edge, y 0 is the top.
// Replace only the words between the backticks. Add or delete whole blocks as you like.
window.TEXT_SIZE = 18; // bigger number = bigger letters

window.PARAGRAPHS = [
  { x: 4,  y: 8,  width: 23, text: `Paragraph one. Top left.` },
  { x: 4,  y: 40, width: 19, text: `Paragraph two. Middle left.` },
  { x: 4,  y: 70, width: 23, text: `Paragraph three. Bottom left.` },
  { x: 74, y: 8,  width: 23, text: `Paragraph four. Top right.` },
  { x: 30, y: 7,  width: 17, text: `Paragraph five. Top middle.` },
  { x: 63, y: 76, width: 15, text: `Paragraph six. Bottom, between the stems.` },
];
