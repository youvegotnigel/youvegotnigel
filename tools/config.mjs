// Everything you are likely to edit lives here.
export const USER = 'youvegotnigel';

export const HERO = {
  name: 'Nigel Mulholland',
  // Typed one after another. The last line stays on screen.
  lines: ['Lead QE and Test Automation Architect', 'Playwright and TypeScript', 'Selenide and Java', 'Making defects hard to introduce'],
};

// [simple-icons key, label]
export const TOOLS = [
  ['siPlaywright', 'Playwright'],
  ['siSelenium', 'Selenium'],
  ['siCypress', 'Cypress'],
  ['siCucumber', 'Cucumber'],
  ['siTypescript', 'TypeScript'],
  ['siOpenjdk', 'Java'],
  ['siJavascript', 'JavaScript'],
  ['siPython', 'Python'],
  ['siPostman', 'Postman'],
  ['siK6', 'k6'],
  ['siApachejmeter', 'JMeter'],
  ['siOwasp', 'OWASP ZAP'],
  ['siGithubactions', 'Actions'],
  ['siJenkins', 'Jenkins'],
  ['siDocker', 'Docker'],
  ['siAmazonaws', 'AWS'],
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
