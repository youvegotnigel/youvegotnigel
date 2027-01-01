// Everything you are likely to edit lives here.
export const USER = 'youvegotnigel';

export const HERO = {
  name: 'Nigel Mulholland',
  // Typed one after another. The last line stays on screen.
  lines: ['Lead QE and Test Automation Architect', 'Playwright and TypeScript', 'Selenide and Java', 'Making defects hard to introduce'],
};

// Seven per row on desktop, four on mobile. Either a simple-icons `icon` with a `colour`, or a `logo` file from tools/logos.
// Use [light, dark] where one value does not suit both themes. `scale` enlarges wide, short logos.
export const TOOLS = [
  // UI and mobile testing
  { label: 'Playwright', logo: 'playwright.svg', scale: 1.15 },
  { label: 'Selenium', icon: 'siSelenium', colour: '#43B02A' },
  { label: 'Selenide', logo: ['selenide-light.svg', 'selenide-dark.svg'] },
  { label: 'Cypress', icon: 'siCypress', colour: ['#1FA67A', '#69D3A7'] },
  { label: 'Appium', logo: 'appium.png' },
  { label: 'Katalon Studio', logo: ['katalon-light.svg', 'katalon-dark.svg'] },
  { label: 'Cucumber', icon: 'siCucumber', colour: ['#12A150', '#23D96C'] },
  // Unit runner, API, performance, security and accessibility
  { label: 'TestNG', wordmark: [['Test', null], ['N', '#D32F2F'], ['G', '#FFB300']] },
  { label: 'Postman', icon: 'siPostman', colour: '#FF6C37' },
  { label: 'Rest Assured', logo: ['rest-assured-light.png', 'rest-assured-dark.png'] },
  { label: 'k6', icon: 'siK6', colour: '#7D64FF' },
  { label: 'JMeter', icon: 'siApachejmeter', colour: ['#D22128', '#F0484F'], scale: 1.4 },
  { label: 'OWASP ZAP', icon: 'siOwasp', colour: ['#00549E', '#4A9BE8'] },
  { label: 'axe-core', logo: 'axe.png' },
  // Languages, build, reporting and CI
  { label: 'TypeScript', icon: 'siTypescript', colour: '#3178C6' },
  { label: 'JavaScript', icon: 'siJavascript', colour: ['#E3B800', '#F7DF1E'] },
  { label: 'Java', logo: 'java.svg', scale: 1.15 },
  { label: 'Python', logo: 'python.svg', scale: 1.25 },
  { label: 'Maven', logo: 'maven.svg', scale: 1.1 },
  { label: 'Allure', logo: 'allure.svg' },
  { label: 'GitHub Actions', icon: 'siGithubactions', colour: '#2088FF' },
  // CI, cloud and device labs
  { label: 'Jenkins', logo: 'jenkins.svg', scale: 1.1 },
  { label: 'Azure DevOps', icon: 'siAzuredevops', colour: ['#0078D7', '#2B95E9'] },
  { label: 'Docker', icon: 'siDocker', colour: '#2496ED' },
  { label: 'AWS', logo: ['aws-light.svg', 'aws-dark.svg'], scale: 1.1 },
  { label: 'BrowserStack', logo: 'browserstack.png' },
  { label: 'Sauce Labs', icon: 'siSaucelabs', colour: ['#1FB872', '#3DDC91'] },
];

export const LAYERS = ['UI', 'API', 'Accessibility', 'Contract', 'Security', 'BDD'];

// covers: the layers tested in that repo.
// Same size, same treatment. Each becomes assets/repo-<file>-*.svg
export const REPOS = [
  { file: 'nios', covers: ['UI', 'API', 'Accessibility', 'Contract', 'Security'], name: 'nios', lines: ['UI, API, accessibility, contract', 'and security tests in one framework'], lang: 'TypeScript' },
  { file: 'pw-ts', covers: ['UI', 'API', 'Accessibility', 'Security'], name: 'pw-ts-framework', lines: ['Strict typing and linting that block', 'broken tests before they merge'], lang: 'TypeScript' },
  { file: 'toolshop-ui', covers: ['UI', 'Accessibility'], name: 'toolshop-ui-tests', lines: ['UI tests built for people and AI', 'agents, with live dashboards'], lang: 'TypeScript' },
  { file: 'toolshop-api', covers: ['API', 'Contract'], name: 'toolshop-api-tests', lines: ['API tests with contract checks', 'and known-bug tracking'], lang: 'TypeScript' },
  { file: 'selenide-bdd', covers: ['UI', 'BDD'], name: 'selenide-cucumber-framework', lines: ['Readable BDD tests in plain', 'English, with live Allure reports'], lang: 'Java' },
  { file: 'cheat-sheet', name: 'playwright-commands-cheat-sheet', lines: ['Searchable commands, with guides', 'to waits, locators and fixtures'], lang: 'JavaScript' },
];

export const LINKS = [
  ['siLinkedin', 'LinkedIn', 'linkedin'],
  ['siMedium', 'Medium', 'medium'],
  ['siX', 'X', 'x'],
  ['siLeetcode', 'LeetCode', 'leetcode'],
  [null, 'Portfolio', 'portfolio'],
];

// Live pages published by the repos, linked under the project cards.
export const REPORTS = [
  ['report', 'UI test dashboard', 'report-ui'],
  ['report', 'API test dashboard', 'report-api'],
  ['report', 'BDD Allure report', 'report-bdd'],
  [null, 'Cheat sheet demo', 'report-cheat-sheet'],
];

// The song card. To change it, replace tools/logos/song-cover.jpg and the links in README.md too.
export const SONG = { label: 'On repeat', name: 'Guilty as Sin x About You', artist: 'Taylor Swift and The 1975', cover: 'song-cover.jpg' };

// The song on YouTube Music. It sits under the card, because the card image can hold only one link.
export const SONG_LINKS = [['siYoutubemusic', 'YouTube Music', 'song-youtube-music', ['#FF0000', '#FF3B3B']]];

export const LANGUAGE_COLOURS = {
  Java: '#f08a24', TypeScript: '#3d8bf0', JavaScript: '#f2cc2f', Python: '#30b0a0', HTML: '#e5533d', Other: '#8e8e93',
};
