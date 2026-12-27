// Browser entry for touch-targets.browser.test.ts. It is bundled by esbuild and
// loaded into a real Chromium page; it is not imported by jsdom tests.
import '@mantine/core/styles.css';
import '@upmo-ai/tokens/tokens.css';
import '../../src/styles.css';
import { createRoot } from 'react-dom/client';
import {
  Button,
  IconButton,
  LivenessIndicator,
  Menu,
  NavItem,
  NavSection,
  Select,
  SideNav,
  UpmoProvider,
} from '../../src/index.ts';

const noop = () => {};

createRoot(document.getElementById('root')!).render(
  <UpmoProvider theme="light" reducedMotion="reduce">
    <div id="controls" style={{ padding: 40, display: 'flex', gap: 40, alignItems: 'center' }}>
      <Button size="xs" data-target="">Save</Button>
      <IconButton aria-label="Copy" tooltip={null} data-target="">
        <span>c</span>
      </IconButton>
      <LivenessIndicator count={2} onClick={noop} />
    </div>
    <div style={{ width: 240 }}>
      <SideNav>
        <NavSection>
          <NavItem label="Tasks" href="#tasks" />
          <NavItem label="Agents" href="#agents" />
        </NavSection>
      </SideNav>
      <Select label="Route" data={['Default', 'Fast']} defaultDropdownOpened comboboxProps={{ withinPortal: false }} />
    </div>
    <div style={{ marginTop: 120 }}>
      <Menu defaultOpened>
        <Menu.Target>
          <Button>More</Button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item>Rename</Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </div>
  </UpmoProvider>,
);
