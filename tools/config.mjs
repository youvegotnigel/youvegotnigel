// Everything you are likely to edit lives here.
export const USER = 'youvegotnigel';

export const HERO = {
  name: 'Nigel Mulholland',
  // Typed one after another. The last line stays on screen.
  lines: ['Lead QE and Test Automation Architect', 'Playwright and TypeScript', 'Selenide and Java', 'Making defects hard to introduce'],
};

// [simple-icons key, label, background, glyph colour]
export const TOOLS = [
  ['siPlaywright', 'Playwright', '#2EAD33'],
  ['siSelenium', 'Selenium', '#43B02A'],
  ['siCypress', 'Cypress', '#1B1E2E', '#69D3A7'],
  ['siCucumber', 'Cucumber', '#0C8A48'],
  ['siTypescript', 'TypeScript', '#3178C6'],
  ['siOpenjdk', 'Java', '#E76F00'],
  ['siJavascript', 'JavaScript', '#F7DF1E', '#1d1d1f'],
  ['siPython', 'Python', '#3776AB'],
  ['siPostman', 'Postman', '#FF6C37'],
  ['siK6', 'k6', '#7D64FF'],
  ['siApachejmeter', 'JMeter', '#D22128'],
  ['siOwasp', 'OWASP ZAP', '#00549E'],
  ['siGithubactions', 'Actions', '#2088FF'],
  ['siJenkins', 'Jenkins', '#D24939'],
  ['siDocker', 'Docker', '#2496ED'],
  ['siAmazonaws', 'AWS', '#232F3E', '#FF9900'],
];

// Same size, same treatment. Each becomes assets/repo-<file>-*.svg
export const REPOS = [
  { file: 'nios', name: 'nios', lines: ['UI, API, accessibility, contract', 'and security tests in one framework'], lang: 'TypeScript' },
  { file: 'pw-ts', name: 'pw-ts-framework', lines: ['Strict typing and linting that block', 'broken tests before they merge'], lang: 'TypeScript' },
  { file: 'toolshop-ui', name: 'toolshop-ui-tests', lines: ['UI tests built for people and AI', 'agents, with live dashboards'], lang: 'TypeScript' },
  { file: 'toolshop-api', name: 'toolshop-api-tests', lines: ['API tests with contract checks', 'and known-bug tracking'], lang: 'TypeScript' },
  { file: 'selenide-bdd', name: 'selenide-cucumber-framework', lines: ['Readable BDD tests in plain', 'English, with live Allure reports'], lang: 'Java' },
  { file: 'cheat-sheet', name: 'playwright-commands-cheat-sheet', lines: ['Searchable commands, with guides', 'to waits, locators and fixtures'], lang: 'JavaScript' },
];

export const LINKS = [
  ['siLinkedin', 'LinkedIn', 'linkedin'],
  ['siMedium', 'Medium', 'medium'],
  ['siX', 'X', 'x'],
  [null, 'Portfolio', 'portfolio'],
];

export const LANGUAGE_COLOURS = {
  Java: '#f08a24', TypeScript: '#3d8bf0', JavaScript: '#f2cc2f', Python: '#30b0a0', HTML: '#e5533d', Other: '#8e8e93',
};
