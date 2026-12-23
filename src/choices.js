export function formatChoices(choices, choiceIndex) {
  return choices.map((choice, index) => `${index === choiceIndex ? '>' : ' '}${choice}`).join(' ');
}
